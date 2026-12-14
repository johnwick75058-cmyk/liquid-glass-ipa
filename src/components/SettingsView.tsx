import { motion } from 'framer-motion'
import { RotateCcw, Sparkles, Sliders } from 'lucide-react'
import { PHYSICS_PRESETS } from '../services/settingsStore.ts'
import type { GlassSettings, PhysicsPreset } from '../types/music.ts'

interface SettingsViewProps {
  settings: GlassSettings
  onChange: (patch: Partial<GlassSettings>) => void
  onReset: () => void
}

export function SettingsView({ settings, onChange, onReset }: SettingsViewProps) {
  const selectPreset = (preset: PhysicsPreset) => {
    if (preset === 'custom') {
      onChange({ physicsPreset: 'custom' })
      return
    }
    const cfg = PHYSICS_PRESETS[preset]
    onChange({
      physicsPreset: preset,
      springStiffness: cfg.stiffness,
      springDamping: cfg.damping,
    })
  }

  return (
    <div
      className="no-scrollbar relative z-10 h-full w-full overflow-y-auto px-4"
      style={{
        paddingTop: 'max(18px, env(safe-area-inset-top))',
        paddingBottom: 'calc(var(--bottom-nav-clearance) + 12px)',
      }}
    >
      <div className="mx-auto flex w-full max-w-[440px] flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-end justify-between px-1">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-white">Liquid Glass</h1>
            <p className="text-xs text-white/65">Live optical refraction &amp; motion physics</p>
          </div>
          <motion.button
            type="button"
            data-testid="reset-settings-btn"
            whileTap={{ scale: 0.95 }}
            onClick={onReset}
            className="liquid-glass-interactive flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset to Defaults</span>
          </motion.button>
        </div>

        {/* Live Optical Swatch Banner */}
        <div className="liquid-glass relative overflow-hidden rounded-[22px] px-4 py-3">
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="liquid-glass-interactive flex h-9 w-9 items-center justify-center rounded-xl">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Live Optical Preview</p>
                <p className="text-[11px] text-white/65 tabular-nums">
                  Blur {settings.glassBlur}px · Tint {settings.glassTint}% · Glow{' '}
                  {settings.ambientGlowBrightness}%
                </p>
              </div>
            </div>
            <span className="liquid-glass-dark-capsule rounded-full px-2.5 py-1 text-[10px] font-medium text-white/85">
              Live CSS Vars
            </span>
          </div>
        </div>

        {/* Section 1: Liquid Glass Controls */}
        <section className="liquid-glass relative overflow-hidden rounded-[24px] p-4">
          <div className="relative z-10 flex flex-col gap-3.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white/70">
              Liquid Glass Controls
            </h2>

            <SliderRow
              testId="slider-glass-blur"
              label="Glass Clarity / Blur"
              valueLabel={`${settings.glassBlur}px`}
              min={0}
              max={28}
              step={1}
              value={settings.glassBlur}
              onChange={(v) => onChange({ glassBlur: v })}
            />

            <SliderRow
              testId="slider-glass-tint"
              label="Glass Tint Opacity"
              valueLabel={`${settings.glassTint}%`}
              min={2}
              max={24}
              step={1}
              value={settings.glassTint}
              onChange={(v) => onChange({ glassTint: v })}
            />

            {/* Living Light Reflections Toggle + Slider */}
            <div className="border-t border-white/10 pt-2.5">
              <ToggleRow
                label="Living Light Reflections"
                subtitle="Pointer-reactive caustics & album color reflections"
                checked={settings.livingReflectionsEnabled}
                onToggle={() =>
                  onChange({ livingReflectionsEnabled: !settings.livingReflectionsEnabled })
                }
              />
              {settings.livingReflectionsEnabled && (
                <div className="mt-2">
                  <SliderRow
                    testId="slider-living-reflections"
                    label="Reflection Intensity"
                    valueLabel={`${settings.livingReflectionsIntensity}%`}
                    min={0}
                    max={100}
                    step={1}
                    value={settings.livingReflectionsIntensity}
                    onChange={(v) => onChange({ livingReflectionsIntensity: v })}
                  />
                </div>
              )}
            </div>

            {/* Ambient Background Glow */}
            <div className="flex flex-col gap-2.5 border-t border-white/10 pt-2.5">
              <SliderRow
                label="Ambient Glow Blur"
                valueLabel={`${settings.ambientGlowBlur}px`}
                min={25}
                max={110}
                step={1}
                value={settings.ambientGlowBlur}
                onChange={(v) => onChange({ ambientGlowBlur: v })}
              />
              <SliderRow
                label="Ambient Glow Brightness"
                valueLabel={`${settings.ambientGlowBrightness}%`}
                min={40}
                max={130}
                step={1}
                value={settings.ambientGlowBrightness}
                onChange={(v) => onChange({ ambientGlowBrightness: v })}
              />
            </div>
          </div>
        </section>

        {/* Section 2: Animation Tweaks */}
        <section className="liquid-glass relative overflow-hidden rounded-[24px] p-4">
          <div className="relative z-10 flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Animation Tweaks
              </h2>
              <Sliders className="h-3.5 w-3.5 text-white/55" />
            </div>

            <SliderRow
              label="Rack-Focus Side Blur"
              valueLabel={`${settings.rackFocusSideBlur}px`}
              min={4}
              max={28}
              step={1}
              value={settings.rackFocusSideBlur}
              onChange={(v) => onChange({ rackFocusSideBlur: v })}
            />

            <SliderRow
              label="Side Cover Scale Depth"
              valueLabel={settings.sideCoverScale.toFixed(2)}
              min={0.72}
              max={0.95}
              step={0.01}
              value={settings.sideCoverScale}
              onChange={(v) => onChange({ sideCoverScale: v })}
            />

            {/* Swipe & Pill Physics Preset */}
            <div className="border-t border-white/10 pt-2.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-white/85">Swipe &amp; Pill Physics Preset</span>
                <span className="text-[11px] font-semibold capitalize text-sky-300">
                  {settings.physicsPreset}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['silky', 'snappy', 'bouncy', 'custom'] as PhysicsPreset[]).map((preset) => {
                  const active = settings.physicsPreset === preset
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => selectPreset(preset)}
                      className={`rounded-full py-1.5 text-[11px] font-semibold capitalize transition-all ${
                        active
                          ? 'liquid-glass-interactive text-white ring-1 ring-white/50'
                          : 'liquid-glass-dark-capsule text-white/75 hover:text-white'
                      }`}
                    >
                      {preset}
                    </button>
                  )
                })}
              </div>

              {settings.physicsPreset === 'custom' && (
                <div className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-black/20 p-3">
                  <SliderRow
                    label="Spring Stiffness"
                    valueLabel={`${settings.springStiffness}`}
                    min={120}
                    max={550}
                    step={5}
                    value={settings.springStiffness}
                    onChange={(v) => onChange({ springStiffness: v })}
                  />
                  <SliderRow
                    label="Spring Damping"
                    valueLabel={`${settings.springDamping}`}
                    min={14}
                    max={48}
                    step={1}
                    value={settings.springDamping}
                    onChange={(v) => onChange({ springDamping: v })}
                  />
                </div>
              )}
            </div>

            <SliderRow
              label="Background Crossfade Speed"
              valueLabel={`${settings.bgCrossfadeMs}ms`}
              min={200}
              max={1200}
              step={25}
              value={settings.bgCrossfadeMs}
              onChange={(v) => onChange({ bgCrossfadeMs: v })}
            />

            <div className="flex flex-col gap-3 border-t border-white/10 pt-2.5">
              <ToggleRow
                label="Elastic Pill Stretch"
                subtitle="Fluid liquid stretch when switching bottom tabs"
                checked={settings.elasticPillStretch}
                onToggle={() => onChange({ elasticPillStretch: !settings.elasticPillStretch })}
              />

              <ToggleRow
                label="Now-Playing Subtle Float"
                subtitle="Gentle breathing micro-motion on active cover"
                checked={settings.nowPlayingFloat}
                onToggle={() => onChange({ nowPlayingFloat: !settings.nowPlayingFloat })}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

interface SliderRowProps {
  label: string
  valueLabel: string
  min: number
  max: number
  step: number
  value: number
  testId?: string
  onChange: (value: number) => void
}

function SliderRow({
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  testId,
  onChange,
}: SliderRowProps) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-white/88">{label}</span>
        <span className="font-semibold text-white tabular-nums">{valueLabel}</span>
      </div>
      <input
        data-testid={testId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="glass-slider mt-0.5"
      />
    </div>
  )
}

interface ToggleRowProps {
  label: string
  subtitle: string
  checked: boolean
  onToggle: () => void
}

function ToggleRow({ label, subtitle, checked, onToggle }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white">{label}</p>
        <p className="text-[11px] text-white/60">{subtitle}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full border border-white/25 p-0.5 transition-colors ${
          checked ? 'bg-sky-400/55' : 'bg-white/15'
        }`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
          className={`block h-5.5 w-5.5 rounded-full bg-white shadow-md ${
            checked ? 'ml-auto' : 'mr-auto'
          }`}
        />
      </button>
    </div>
  )
}
