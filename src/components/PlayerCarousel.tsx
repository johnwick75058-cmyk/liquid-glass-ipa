import { useEffect, useMemo, useRef, useState } from 'react'
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'framer-motion'
import {
  Disc3,
  FolderOpen,
  Info,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react'
import { getSpringTransition } from '../services/settingsStore.ts'
import type { GlassSettings, TrackRecord } from '../types/music.ts'
import { formatTime, hexToRgbTriplet } from '../utils/format.ts'
import { LiquidScrubber } from './LiquidScrubber.tsx'
import { MarqueeText } from './MarqueeText.tsx'
import { MiniWaveform } from './MiniWaveform.tsx'

interface PlayerCarouselProps {
  tracks: TrackRecord[]
  activeIndex: number
  isPlaying: boolean
  currentTime: number
  duration: number
  shuffle: boolean
  loop: boolean
  settings: GlassSettings
  isImporting: boolean
  onSelectIndex: (index: number) => void
  onTogglePlay: () => void
  onNext: () => void
  onPrev: () => void
  onSeek: (seconds: number) => void
  onToggleShuffle: () => void
  onToggleLoop: () => void
  onOpenInfo: (track: TrackRecord) => void
  onImportFiles: () => void
  onLoadDemoTracks: () => void
}

interface CoverCardProps {
  track: TrackRecord
  index: number
  trackOffset: MotionValue<number>
  pitch: number
  cardSize: number
  sideBlur: number
  sideScale: number
  isActive: boolean
  isPlaying: boolean
  nowPlayingFloat: boolean
  isDragging: boolean
  livingReflections: boolean
  onCardClick: () => void
}

function CoverCard({
  track,
  index,
  trackOffset,
  pitch,
  cardSize,
  sideBlur,
  sideScale,
  isActive,
  isPlaying,
  nowPlayingFloat,
  isDragging,
  livingReflections,
  onCardClick,
}: CoverCardProps) {
  const x = useTransform(trackOffset, (offset) => index * pitch + offset)

  const scale = useTransform(trackOffset, (offset) => {
    const dist = Math.abs((index * pitch + offset) / Math.max(1, pitch))
    const t = Math.min(dist, 1)
    return 1 - (1 - sideScale) * t
  })

  const opacity = useTransform(trackOffset, (offset) => {
    const dist = Math.abs((index * pitch + offset) / Math.max(1, pitch))
    if (dist <= 1) {
      return 1 - 0.35 * dist
    }
    return Math.max(0, 0.65 - (dist - 1) * 0.65)
  })

  const filter = useTransform(trackOffset, (offset) => {
    const dist = Math.abs((index * pitch + offset) / Math.max(1, pitch))
    const blurPx = Math.min(dist, 1.25) * sideBlur
    return `blur(${blurPx.toFixed(2)}px)`
  })

  // Subtle 3D optical lens tilt & moving light sweep while swiping
  const rotateY = useTransform(trackOffset, (offset) => {
    const signedDist = (index * pitch + offset) / Math.max(1, pitch)
    const clamped = Math.max(-1.2, Math.min(1.2, signedDist))
    return clamped * -9
  })

  const glintTranslateX = useTransform(trackOffset, (offset) => {
    const signedDist = (index * pitch + offset) / Math.max(1, pitch)
    return `${Math.max(-90, Math.min(90, signedDist * 65))}%`
  })

  const glintOpacity = useTransform(trackOffset, (offset) => {
    if (!livingReflections) return 0
    const dist = Math.abs((index * pitch + offset) / Math.max(1, pitch))
    return Math.min(0.65, dist * 0.85)
  })

  const zIndex = useTransform(trackOffset, (offset) => {
    const dist = Math.abs((index * pitch + offset) / Math.max(1, pitch))
    return Math.round(50 - dist * 10)
  })

  const shouldFloat = isActive && isPlaying && nowPlayingFloat && !isDragging
  const accentRgb = hexToRgbTriplet(track.accentColor)

  return (
    <motion.div
      data-testid={`cover-card-${index}`}
      onClick={onCardClick}
      style={{
        width: cardSize,
        height: cardSize,
        x,
        scale,
        opacity,
        filter,
        rotateY,
        transformPerspective: 900,
        zIndex,
        marginLeft: -cardSize / 2,
        marginTop: -cardSize / 2,
      }}
      className="absolute left-1/2 top-1/2 cursor-pointer select-none will-change-transform"
    >
      <motion.div
        animate={
          shouldFloat
            ? {
                y: [0, -5, 0],
                scale: [1, 1.012, 1],
              }
            : {
                y: 0,
                scale: 1,
              }
        }
        transition={
          shouldFloat
            ? {
                duration: 4.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }
            : {
                duration: 0.35,
                ease: 'easeOut',
              }
        }
        className={`liquid-glass relative h-full w-full overflow-hidden rounded-[26px] p-[6px] ${
          isActive && isPlaying ? 'liquid-glass-alive-playing' : ''
        }`}
        style={{
          boxShadow: isActive
            ? `0 22px 54px rgba(0, 0, 0, 0.56), 0 0 36px rgba(${accentRgb}, ${isPlaying ? 0.34 : 0.14})`
            : '0 18px 42px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div className="relative z-10 h-full w-full overflow-hidden rounded-[20px]">
          {track.coverDataUrl ? (
            <img
              src={track.coverDataUrl}
              alt={`${track.title} album art`}
              draggable={false}
              className="pointer-events-none h-full w-full select-none object-cover"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{
                background: `linear-gradient(145deg, ${track.accentColor}cc, #0b1020)`,
              }}
            >
              <Disc3 className="h-16 w-16 text-white/75" strokeWidth={1.3} />
            </div>
          )}

          {/* Dynamic swipe-reactive liquid light reflection across the glass cover */}
          <motion.div
            aria-hidden="true"
            style={{
              x: glintTranslateX,
              opacity: glintOpacity,
            }}
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-2/3 rotate-12 bg-gradient-to-r from-transparent via-white/30 to-transparent blur-md"
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

export function PlayerCarousel({
  tracks,
  activeIndex,
  isPlaying,
  currentTime,
  duration,
  shuffle,
  loop,
  settings,
  isImporting,
  onSelectIndex,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onToggleShuffle,
  onToggleLoop,
  onOpenInfo,
  onImportFiles,
  onLoadDemoTracks,
}: PlayerCarouselProps) {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 390,
    height: typeof window !== 'undefined' ? window.innerHeight : 844,
  }))
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const updateSize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight })
    }
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  // Size square cover to ~74vw (max 320px) while guaranteeing clean clearance above floating pill
  const cardSize = useMemo(() => {
    const vwTarget = viewport.width * 0.74
    const heightBudget = Math.max(200, (viewport.height - 348) * 0.85)
    return Math.round(Math.max(200, Math.min(320, vwTarget, heightBudget)))
  }, [viewport.width, viewport.height])

  const pitch = useMemo(() => {
    const gap = Math.max(10, Math.min(22, viewport.width * 0.032))
    return Math.round(cardSize * (0.5 + settings.sideCoverScale * 0.5) + gap)
  }, [cardSize, settings.sideCoverScale, viewport.width])

  const springTransition = useMemo(() => getSpringTransition(settings), [settings])
  const trackOffset = useMotionValue(-activeIndex * pitch)

  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null)
  const dragStartOffsetRef = useRef(0)
  const isDraggingRef = useRef(false)
  const didDragRef = useRef(false)
  const prevIndexRef = useRef(activeIndex)
  const prevPitchRef = useRef(pitch)

  useEffect(() => {
    if (isDraggingRef.current) return
    const target = -activeIndex * pitch
    const indexChanged = prevIndexRef.current !== activeIndex
    const pitchChanged = prevPitchRef.current !== pitch
    prevIndexRef.current = activeIndex
    prevPitchRef.current = pitch

    animControlsRef.current?.stop()
    if (pitchChanged && !indexChanged) {
      trackOffset.set(target)
    } else {
      animControlsRef.current = animate(trackOffset, target, springTransition)
    }
  }, [activeIndex, pitch, springTransition, trackOffset])

  useEffect(() => {
    if (tracks.length === 0) return
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        onNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onPrev()
      } else if (e.key === ' ') {
        e.preventDefault()
        onTogglePlay()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [tracks.length, onNext, onPrev, onTogglePlay])

  const activeTrack = tracks[activeIndex] ?? null

  const handlePanStart = () => {
    if (tracks.length === 0) return
    animControlsRef.current?.stop()
    isDraggingRef.current = true
    didDragRef.current = true
    dragStartOffsetRef.current = trackOffset.get()
    setIsDragging(true)
  }

  const handlePan = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (!isDraggingRef.current || tracks.length === 0) return
    let nextOffset = dragStartOffsetRef.current + info.offset.x
    const maxOffset = 0
    const minOffset = -(tracks.length - 1) * pitch
    if (nextOffset > maxOffset) {
      nextOffset = maxOffset + (nextOffset - maxOffset) * 0.28
    } else if (nextOffset < minOffset) {
      nextOffset = minOffset + (nextOffset - minOffset) * 0.28
    }
    trackOffset.set(nextOffset)
  }

  const handlePanEnd = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
    setIsDragging(false)

    if (tracks.length === 0) return
    const virtualIdx = -trackOffset.get() / Math.max(1, pitch)
    const velocityBoost = Math.max(
      -0.55,
      Math.min(0.55, -info.velocity.x / (Math.max(1, pitch) * 3.0)),
    )
    const targetIdx = Math.max(
      0,
      Math.min(tracks.length - 1, Math.round(virtualIdx + velocityBoost)),
    )

    if (targetIdx !== activeIndex) {
      onSelectIndex(targetIdx)
    } else {
      animControlsRef.current = animate(trackOffset, -targetIdx * pitch, springTransition)
    }

    window.setTimeout(() => {
      didDragRef.current = false
    }, 50)
  }

  const visibleCards = useMemo(() => {
    if (tracks.length === 0) return []
    const start = Math.max(0, activeIndex - 3)
    const end = Math.min(tracks.length - 1, activeIndex + 3)
    const items: { track: TrackRecord; index: number }[] = []
    for (let i = start; i <= end; i++) {
      items.push({ track: tracks[i], index: i })
    }
    return items
  }, [tracks, activeIndex])

  if (tracks.length === 0) {
    return (
      <div
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-5"
        style={{
          paddingTop: 'max(18px, env(safe-area-inset-top))',
          paddingBottom: 'var(--bottom-nav-clearance)',
        }}
      >
        <div className="liquid-glass relative w-full max-w-[332px] overflow-hidden rounded-[26px] p-6 text-center">
          <div className="relative z-10 flex flex-col items-center">
            <div className="liquid-glass-interactive mb-4 flex h-16 w-16 items-center justify-center rounded-2xl">
              <Disc3 className="h-8 w-8 text-white/90" strokeWidth={1.6} />
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-white">
              GlassWave Offline Vault
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-white/70">
              Import songs directly from your iPhone Files app or load 4 offline synth tracks to
              experience the Liquid Glass blur carousel.
            </p>

            <div className="mt-5 flex w-full flex-col gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={isImporting}
                onClick={onImportFiles}
                className="liquid-glass-interactive flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white"
              >
                <FolderOpen className="h-4 w-4" />
                <span>{isImporting ? 'Importing Audio...' : 'Import from Files'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={isImporting}
                onClick={onLoadDemoTracks}
                className="liquid-glass-dark-capsule flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-medium text-white/90"
              >
                <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                <span>Load 4 Offline Demo Tracks</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="relative z-10 flex h-full w-full flex-col items-center justify-center overflow-hidden"
      style={{
        paddingTop: 'max(14px, env(safe-area-inset-top))',
        paddingBottom: 'var(--bottom-nav-clearance)',
      }}
    >
      {/* Living Top Liquid Glass Status Capsule */}
      <div className="mb-3 flex items-center justify-center">
        <div
          className={`liquid-glass relative flex items-center gap-2 rounded-full px-3.5 py-1 text-[10.5px] font-medium tracking-wide text-white/85 tabular-nums ${
            isPlaying ? 'liquid-glass-alive-playing' : ''
          }`}
        >
          <span
            className={`relative z-10 h-1.5 w-1.5 rounded-full transition-all ${
              isPlaying ? 'scale-110 bg-white shadow-[0_0_8px_#fff]' : 'bg-white/40'
            }`}
          />
          <span className="relative z-10">
            {activeIndex + 1} / {tracks.length}
          </span>
          {activeTrack && (
            <span className="relative z-10 border-l border-white/15 pl-2 text-[9.5px] uppercase tracking-wider text-white/68">
              {activeTrack.formatLabel.split('·')[0].trim()}
            </span>
          )}
        </div>
      </div>

      {/* Horizontal Rack-Focus Blur Carousel */}
      <motion.div
        data-testid="player-carousel-stage"
        className="relative w-full shrink-0 cursor-grab touch-pan-y active:cursor-grabbing"
        style={{ height: cardSize + 14 }}
        onPointerDown={() => {
          animControlsRef.current?.stop()
        }}
        onPanStart={handlePanStart}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
      >
        {visibleCards.map(({ track, index }) => (
          <CoverCard
            key={track.id}
            track={track}
            index={index}
            trackOffset={trackOffset}
            pitch={pitch}
            cardSize={cardSize}
            sideBlur={settings.rackFocusSideBlur}
            sideScale={settings.sideCoverScale}
            isActive={index === activeIndex}
            isPlaying={isPlaying}
            nowPlayingFloat={settings.nowPlayingFloat}
            isDragging={isDragging}
            livingReflections={
              settings.livingReflectionsEnabled && settings.livingReflectionsIntensity > 0
            }
            onCardClick={() => {
              if (didDragRef.current) return
              if (index === activeIndex) {
                onTogglePlay()
              } else {
                onSelectIndex(index)
              }
            }}
          />
        ))}
      </motion.div>

      {/* Living Liquid Glass Floating Info Card Directly Under Album Art (Stationary) */}
      {activeTrack && (
        <div
          data-testid="floating-info-card"
          style={{ width: cardSize }}
          className={`liquid-glass relative mt-4 shrink-0 overflow-hidden rounded-[24px] px-3.5 py-3 ${
            isPlaying ? 'liquid-glass-alive-playing' : ''
          }`}
        >
          <div className="relative z-10 flex flex-col gap-2.5">
            {/* Top Row: Title & Artist | Animated Mini Waveform | Duration Info Pill */}
            <div className="flex items-center justify-between gap-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTrack.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="min-w-0 flex-1"
                >
                  <MarqueeText
                    text={activeTrack.title}
                    className="text-[14.5px] font-semibold leading-tight tracking-tight text-white"
                  />
                  <p className="mt-0.5 truncate text-[11.5px] font-medium text-white/70">
                    {activeTrack.artist}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="shrink-0">
                <MiniWaveform isPlaying={isPlaying} />
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => onOpenInfo(activeTrack)}
                aria-label="Open track information"
                className="liquid-glass-interactive flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold text-white/92 tabular-nums"
              >
                <span>{formatTime(duration || activeTrack.duration)}</span>
                <Info className="h-3 w-3 text-white/78" />
              </motion.button>
            </div>

            {/* Middle Row: iOS 27 Refractive Droplet Scrubber */}
            <LiquidScrubber
              currentTime={currentTime}
              duration={duration || activeTrack.duration}
              onSeek={onSeek}
            />

            {/* Bottom Row: Tactile Liquid Glass Droplet Controls */}
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={onToggleShuffle}
                aria-label="Toggle shuffle"
                aria-pressed={shuffle}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                  shuffle
                    ? 'liquid-glass-interactive text-white'
                    : 'text-white/62 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Shuffle className="h-3.5 w-3.5" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={onPrev}
                aria-label="Previous track"
                className="liquid-glass-dark-capsule flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90"
              >
                <SkipBack className="h-4 w-4 fill-white/90" />
              </motion.button>

              <motion.button
                type="button"
                data-testid="play-pause-btn"
                whileTap={{ scale: 0.93 }}
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="liquid-glass-interactive relative flex h-9 flex-1 items-center justify-center gap-1.5 overflow-hidden rounded-full px-3 text-xs font-semibold text-white"
              >
                {isPlaying && settings.livingReflectionsEnabled && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ['-120%', '220%'] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.4 }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  />
                )}
                {isPlaying ? (
                  <>
                    <Pause className="relative z-10 h-3.5 w-3.5 fill-white" />
                    <span className="relative z-10">Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="relative z-10 h-3.5 w-3.5 fill-white" />
                    <span className="relative z-10">Play</span>
                  </>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={onNext}
                aria-label="Next track"
                className="liquid-glass-dark-capsule flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90"
              >
                <SkipForward className="h-4 w-4 fill-white/90" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={onToggleLoop}
                aria-label="Toggle repeat track"
                aria-pressed={loop}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                  loop
                    ? 'liquid-glass-interactive text-white'
                    : 'text-white/62 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
