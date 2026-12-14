import type { TrackRecord } from '../types/music.ts'

export interface AudioSnapshot {
  trackId: string | null
  isPlaying: boolean
  currentTime: number
  duration: number
  isBuffering: boolean
}

interface EngineHandlers {
  onNext?: () => void
  onPrev?: () => void
  onEnded?: () => void
}

class SingleAudioEngine {
  private readonly audio: HTMLAudioElement
  private activeObjectUrl: string | null = null
  private currentTrackId: string | null = null
  private currentTrack: TrackRecord | null = null
  private loadToken = 0
  private baseVolume = 1
  private fadeMultiplier = 1
  private listeners = new Set<(snap: AudioSnapshot) => void>()
  private handlers: EngineHandlers = {}
  private isBuffering = false

  constructor() {
    this.audio = new Audio()
    this.audio.preload = 'auto'
    ;(this.audio as unknown as { playsInline?: boolean }).playsInline = true
    this.audio.volume = 1

    this.audio.addEventListener('play', () => {
      this.syncMediaPlaybackState('playing')
      this.emit()
    })
    this.audio.addEventListener('pause', () => {
      this.syncMediaPlaybackState('paused')
      this.emit()
    })
    this.audio.addEventListener('timeupdate', () => {
      this.syncMediaPosition()
      this.emit()
    })
    this.audio.addEventListener('loadedmetadata', () => {
      this.syncMediaPosition()
      this.emit()
    })
    this.audio.addEventListener('durationchange', () => {
      this.syncMediaPosition()
      this.emit()
    })
    this.audio.addEventListener('waiting', () => {
      this.isBuffering = true
      this.emit()
    })
    this.audio.addEventListener('canplay', () => {
      this.isBuffering = false
      this.emit()
    })
    this.audio.addEventListener('ended', () => {
      this.isBuffering = false
      this.emit()
      this.handlers.onEnded?.()
    })

    this.registerMediaSessionHandlers()
  }

  setHandlers(handlers: EngineHandlers): void {
    this.handlers = handlers
  }

  subscribe(listener: (snap: AudioSnapshot) => void): () => void {
    this.listeners.add(listener)
    listener(this.getSnapshot())
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot(): AudioSnapshot {
    const rawDuration = this.audio.duration
    const duration =
      Number.isFinite(rawDuration) && rawDuration > 0
        ? rawDuration
        : (this.currentTrack?.duration ?? 0)
    return {
      trackId: this.currentTrackId,
      isPlaying: !this.audio.paused && !this.audio.ended,
      currentTime: Number.isFinite(this.audio.currentTime) ? this.audio.currentTime : 0,
      duration,
      isBuffering: this.isBuffering,
    }
  }

  setLoop(loop: boolean): void {
    this.audio.loop = loop
  }

  setFadeMultiplier(multiplier: number): void {
    this.fadeMultiplier = Math.max(0, Math.min(1, multiplier))
    this.applyVolume()
  }

  restoreVolume(): void {
    this.fadeMultiplier = 1
    this.applyVolume()
  }

  private applyVolume(): void {
    const target = Math.max(0, Math.min(1, this.baseVolume * this.fadeMultiplier))
    this.audio.volume = target
  }

  async loadTrack(track: TrackRecord | null, autoplay: boolean): Promise<void> {
    const token = ++this.loadToken

    if (!track) {
      this.audio.pause()
      this.currentTrackId = null
      this.currentTrack = null
      this.isBuffering = false
      this.audio.removeAttribute('src')
      this.audio.load()
      if (this.activeObjectUrl) {
        URL.revokeObjectURL(this.activeObjectUrl)
        this.activeObjectUrl = null
      }
      this.clearMediaSession()
      this.emit()
      return
    }

    if (this.currentTrackId === track.id && this.activeObjectUrl) {
      this.currentTrack = track
      this.updateMediaMetadata(track)
      if (autoplay && this.audio.paused) {
        await this.safePlay(token)
      }
      this.emit()
      return
    }

    // Strictly stop any active playback before loading next source
    this.audio.pause()
    this.isBuffering = false

    const prevUrl = this.activeObjectUrl
    const nextUrl = URL.createObjectURL(track.audioBlob)
    this.activeObjectUrl = nextUrl
    this.currentTrackId = track.id
    this.currentTrack = track

    this.audio.src = nextUrl
    this.audio.currentTime = 0
    this.audio.load()

    if (prevUrl) {
      URL.revokeObjectURL(prevUrl)
    }

    this.updateMediaMetadata(track)
    this.emit()

    if (autoplay) {
      this.restoreVolume()
      await this.safePlay(token)
    }
  }

  updateTrackMetadataOnly(track: TrackRecord): void {
    if (this.currentTrackId !== track.id) return
    this.currentTrack = track
    this.updateMediaMetadata(track)
  }

  async play(): Promise<void> {
    if (!this.currentTrackId || !this.activeObjectUrl) return
    this.restoreVolume()
    const token = this.loadToken
    await this.safePlay(token)
  }

  pause(): void {
    this.audio.pause()
    this.emit()
  }

  async togglePlay(): Promise<void> {
    if (!this.currentTrackId) return
    if (this.audio.paused || this.audio.ended) {
      await this.play()
    } else {
      this.pause()
    }
  }

  seek(seconds: number): void {
    const snap = this.getSnapshot()
    const maxDur = snap.duration > 0 ? snap.duration : 0
    const clamped = Math.max(0, Math.min(maxDur, seconds))
    try {
      this.audio.currentTime = clamped
    } catch {
      // Ignore seek before metadata ready
    }
    this.syncMediaPosition()
    this.emit()
  }

  private async safePlay(expectedToken: number): Promise<void> {
    if (expectedToken !== this.loadToken) return
    try {
      await this.audio.play()
    } catch (err) {
      // Ignore AbortError when rapid swiping supersedes an inflight play()
      if (err instanceof DOMException && err.name === 'AbortError') return
    }
    if (expectedToken !== this.loadToken) {
      this.audio.pause()
    }
    this.emit()
  }

  private emit(): void {
    const snapshot = this.getSnapshot()
    for (const listener of this.listeners) {
      listener(snapshot)
    }
  }

  private updateMediaMetadata(track: TrackRecord): void {
    if (!('mediaSession' in navigator)) return
    try {
      const artwork: MediaImage[] = track.coverDataUrl
        ? [
            {
              src: track.coverDataUrl,
              sizes: '512x512',
              type: 'image/jpeg',
            },
          ]
        : []
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: track.album,
        artwork,
      })
    } catch {
      // Ignore MediaMetadata errors on unsupported browsers
    }
  }

  private clearMediaSession(): void {
    if (!('mediaSession' in navigator)) return
    try {
      navigator.mediaSession.metadata = null
      navigator.mediaSession.playbackState = 'none'
    } catch {
      // Ignore
    }
  }

  private syncMediaPlaybackState(state: MediaSessionPlaybackState): void {
    if (!('mediaSession' in navigator)) return
    try {
      navigator.mediaSession.playbackState = state
    } catch {
      // Ignore
    }
  }

  private syncMediaPosition(): void {
    if (!('mediaSession' in navigator) || !('setPositionState' in navigator.mediaSession)) {
      return
    }
    const snap = this.getSnapshot()
    if (!Number.isFinite(snap.duration) || snap.duration <= 0) return
    const pos = Math.max(0, Math.min(snap.duration, snap.currentTime))
    try {
      navigator.mediaSession.setPositionState({
        duration: snap.duration,
        playbackRate: this.audio.playbackRate || 1,
        position: pos,
      })
    } catch {
      // Ignore invalid position state errors
    }
  }

  private registerMediaSessionHandlers(): void {
    if (!('mediaSession' in navigator)) return
    const ms = navigator.mediaSession
    const safeHandle = (action: MediaSessionAction, fn: MediaSessionActionHandler) => {
      try {
        ms.setActionHandler(action, fn)
      } catch {
        // Action not supported
      }
    }

    safeHandle('play', () => {
      void this.play()
    })
    safeHandle('pause', () => {
      this.pause()
    })
    safeHandle('previoustrack', () => {
      this.handlers.onPrev?.()
    })
    safeHandle('nexttrack', () => {
      this.handlers.onNext?.()
    })
    safeHandle('seekto', (details) => {
      if (typeof details.seekTime === 'number') {
        this.seek(details.seekTime)
      }
    })
    safeHandle('seekbackward', (details) => {
      const offset = details.seekOffset ?? 10
      this.seek(this.getSnapshot().currentTime - offset)
    })
    safeHandle('seekforward', (details) => {
      const offset = details.seekOffset ?? 10
      this.seek(this.getSnapshot().currentTime + offset)
    })
  }
}

export const audioEngine = new SingleAudioEngine()
