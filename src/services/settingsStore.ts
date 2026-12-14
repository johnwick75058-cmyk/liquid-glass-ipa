import type { GlassSettings, PhysicsPreset } from '../types/music.ts'

const SETTINGS_STORAGE_KEY = 'glasswave.settings.v1'

export const PHYSICS_PRESETS: Record<
  Exclude<PhysicsPreset, 'custom'>,
  { label: string; stiffness: number; damping: number }
> = {
  silky: { label: 'Silky', stiffness: 220, damping: 28 },
  snappy: { label: 'Snappy', stiffness: 420, damping: 34 },
  bouncy: { label: 'Bouncy', stiffness: 340, damping: 17 },
}

export const DEFAULT_GLASS_SETTINGS: GlassSettings = {
  glassBlur: 12,
  glassTint: 7,
  livingReflectionsEnabled: true,
  livingReflectionsIntensity: 85,
  ambientGlowBlur: 65,
  ambientGlowBrightness: 85,
  rackFocusSideBlur: 14,
  sideCoverScale: 0.84,
  physicsPreset: 'silky',
  springStiffness: 220,
  springDamping: 28,
  bgCrossfadeMs: 650,
  elasticPillStretch: true,
  nowPlayingFloat: true,
}

export function loadSettings(): GlassSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_GLASS_SETTINGS }
    const parsed = JSON.parse(raw) as Partial<GlassSettings>
    return {
      ...DEFAULT_GLASS_SETTINGS,
      ...parsed,
    }
  } catch {
    return { ...DEFAULT_GLASS_SETTINGS }
  }
}

export function saveSettings(settings: GlassSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function applySettingsToCssVars(settings: GlassSettings): void {
  const root = document.documentElement.style
  root.setProperty('--glass-blur', `${settings.glassBlur}px`)
  root.setProperty('--glass-tint', (settings.glassTint / 100).toFixed(3))
  const reflectionScalar = settings.livingReflectionsEnabled
    ? settings.livingReflectionsIntensity / 100
    : 0
  root.setProperty('--glass-reflection', reflectionScalar.toFixed(3))
  root.setProperty('--ambient-blur', `${settings.ambientGlowBlur}px`)
  root.setProperty('--ambient-brightness', (settings.ambientGlowBrightness / 100).toFixed(3))
  root.setProperty('--bg-crossfade-ms', `${settings.bgCrossfadeMs}ms`)
}

export function getSpringTransition(settings: GlassSettings) {
  const preset =
    settings.physicsPreset === 'custom'
      ? { stiffness: settings.springStiffness, damping: settings.springDamping }
      : PHYSICS_PRESETS[settings.physicsPreset]

  return {
    type: 'spring' as const,
    stiffness: preset.stiffness,
    damping: preset.damping,
    mass: 0.9,
  }
}
