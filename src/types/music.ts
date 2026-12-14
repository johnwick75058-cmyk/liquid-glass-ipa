export type AppTab = 'player' | 'files' | 'timer' | 'settings' | 'search'

export type PhysicsPreset = 'silky' | 'snappy' | 'bouncy' | 'custom'

export interface TrackRecord {
  id: string
  title: string
  artist: string
  album: string
  fileName: string
  mimeType: string
  formatLabel: string
  fileSize: number
  duration: number
  sampleRate: number | null
  channels: number | null
  estimatedBitrateKbps: number | null
  dateImported: number
  audioBlob: Blob
  coverBlob: Blob | null
  coverDataUrl: string | null
  accentColor: string
  isDemo?: boolean
}

export type SleepTimerMode = 'duration' | 'end-of-track'

export interface SleepTimerState {
  active: boolean
  paused: boolean
  mode: SleepTimerMode
  totalSeconds: number
  remainingSeconds: number
  gentleFadeOut: boolean
}

export interface GlassSettings {
  glassBlur: number
  glassTint: number
  livingReflectionsEnabled: boolean
  livingReflectionsIntensity: number
  ambientGlowBlur: number
  ambientGlowBrightness: number
  rackFocusSideBlur: number
  sideCoverScale: number
  physicsPreset: PhysicsPreset
  springStiffness: number
  springDamping: number
  bgCrossfadeMs: number
  elasticPillStretch: boolean
  nowPlayingFloat: boolean
}
