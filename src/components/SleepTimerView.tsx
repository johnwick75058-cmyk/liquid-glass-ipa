import { motion } from 'framer-motion'
import { Moon, Pause, Play, Plus, RotateCcw, Sparkles } from 'lucide-react'
import type { SleepTimerState } from '../types/music.ts'
import { formatTime } from '../utils/format.ts'

interface SleepTimerViewProps {
  sleepTimer: SleepTimerState
  selectedMinutes: number
  trackCurrentTime: number
  trackDuration: number
  onSelectMinutes: (minutes: number) => void
  onStartDuration: (minutes: number) => void
  onStartEndOfTrack: () => void
  onTogglePause: () => void
  onAddFiveMinutes: () => void
  onCancel: () => void
  onToggleFadeOut: () => void
}

const PRESET_MINUTES = [5, 10, 15, 30, 45, 60]

export function SleepTimerView({
  sleepTimer,
  selectedMinutes,
  trackCurrentTime,
  trackDuration,
  onSelectMinutes,
  onStartDuration,
  onStartEndOfTrack,
  onTogglePause,
  onAddFiveMinutes,
  onCancel,
  onToggleFadeOut,
}: SleepTimerViewProps) {
  const isEndOfTrack = sleepTimer.active && sleepTimer.mode === 'end-of-track'
  const trackRemaining = Math.max(0, trackDuration - trackCurrentTime)

  const progressRatio = (() => {
    if (!sleepTimer.active) return 1
    if (isEndOfTrack) {
      return trackDuration > 0 ? Math.max(0, Math.min(1, trackRemaining / trackDuration)) : 1
    }
    return sleepTimer.totalSeconds > 0
      ? Math.max(0, Math.min(1, sleepTimer.remainingSeconds / sleepTimer.totalSeconds))
      : 0
  })()

  const ringRadius = 74
  const circumference = 2 * Math.PI * ringRadius
  const dashOffset = circumference * (1 - progressRatio)

  const displayReadout = sleepTimer.active
    ? isEndOfTrack
      ? trackDuration > 0
        ? formatTime(trackRemaining)
        : 'End'
      : formatTime(sleepTimer.remainingSeconds)
    : formatTime(selectedMinutes * 60)

  const statusLabel = sleepTimer.active
    ? sleepTimer.paused
      ? 'Timer Paused'
      : isEndOfTrack
        ? 'Stopping at End of Track'
        : sleepTimer.gentleFadeOut && sleepTimer.remainingSeconds <= 15
          ? 'Fading Out Gently...'
          : 'Sleep Timer Active'
    : 'Ready to Start'

  return (
    <div
      className="no-scrollbar relative z-10 h-full w-full overflow-y-auto px-4"
      style={{
        paddingTop: 'max(18px, env(safe-area-inset-top))',
        paddingBottom: 'calc(var(--bottom-nav-clearance) + 12px)',
      }}
    >
      <div className="mx-auto flex w-full max-w-[420px] flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-end justify-between px-1">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-white">Sleep Timer</h1>
            <p className="text-xs text-white/65">Automatic playback pause with gentle fade</p>
          </div>
          <Moon className="h-5 w-5 text-white/75" />
        </div>

        {/* Circular Liquid Glass Ring Card */}
        <div className="liquid-glass relative flex flex-col items-center overflow-hidden rounded-[26px] px-5 py-6">
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative flex h-[184px] w-[184px] items-center justify-center">
              <svg
                viewBox="0 0 180 180"
                className="h-full w-full -rotate-90 drop-shadow-[0_0_16px_rgba(255,255,255,0.22)]"
              >
                <defs>
                  <linearGradient id="sleepRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.88" />
                  </linearGradient>
                </defs>
                {/* Glass Track Ring */}
                <circle
                  cx="90"
                  cy="90"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="7.5"
                />
                {/* Live Progress Arc */}
                <circle
                  cx="90"
                  cy="90"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#sleepRingGrad)"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-300 ease-linear"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  data-testid="sleep-timer-countdown"
                  className="text-[32px] font-bold tracking-tight text-white tabular-nums"
                >
                  {displayReadout}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-white/65">{statusLabel}</span>
              </div>
            </div>

            {/* Primary Controls: Start / Pause / +5m / Cancel */}
            <div className="mt-4 flex w-full items-center justify-center gap-2">
              {!sleepTimer.active ? (
                <motion.button
                  type="button"
                  data-testid="sleep-start-btn"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onStartDuration(selectedMinutes)}
                  className="liquid-glass-interactive flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>Start {selectedMinutes}m Timer</span>
                </motion.button>
              ) : (
                <>
                  {!isEndOfTrack && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={onTogglePause}
                      className="liquid-glass-interactive flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold text-white"
                    >
                      {sleepTimer.paused ? (
                        <>
                          <Play className="h-3.5 w-3.5 fill-white" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-3.5 w-3.5 fill-white" />
                          <span>Pause</span>
                        </>
                      )}
                    </motion.button>
                  )}

                  {!isEndOfTrack && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={onAddFiveMinutes}
                      className="liquid-glass-dark-capsule flex items-center justify-center gap-1 rounded-full px-3.5 py-2.5 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>5m</span>
                    </motion.button>
                  )}

                  <motion.button
                    type="button"
                    data-testid="sleep-cancel-btn"
                    whileTap={{ scale: 0.95 }}
                    onClick={onCancel}
                    className={`flex items-center justify-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/20 px-4 py-2.5 text-xs font-semibold text-rose-100 backdrop-blur-md ${
                      isEndOfTrack ? 'flex-1' : ''
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Cancel</span>
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Presets & Custom Slider */}
        <div className="liquid-glass relative overflow-hidden rounded-[24px] p-4">
          <div className="relative z-10">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Quick Presets
              </span>
              <span className="text-xs font-medium text-white/75 tabular-nums">
                {selectedMinutes} min
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESET_MINUTES.map((mins) => {
                const isSelected =
                  sleepTimer.active && sleepTimer.mode === 'duration'
                    ? Math.round(sleepTimer.totalSeconds / 60) === mins
                    : selectedMinutes === mins
                return (
                  <motion.button
                    key={mins}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      onSelectMinutes(mins)
                      onStartDuration(mins)
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'liquid-glass-interactive text-white ring-1 ring-white/50'
                        : 'liquid-glass-dark-capsule text-white/80 hover:text-white'
                    }`}
                  >
                    {mins}m
                  </motion.button>
                )
              })}

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onStartEndOfTrack}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  isEndOfTrack
                    ? 'liquid-glass-interactive text-sky-200 ring-1 ring-sky-300/60'
                    : 'liquid-glass-dark-capsule text-white/85 hover:text-white'
                }`}
              >
                End of Track
              </motion.button>
            </div>

            {/* Custom 1-120 min Slider */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-white/75">
                <span>Custom Duration</span>
                <span className="font-semibold text-white tabular-nums">{selectedMinutes} min</span>
              </div>
              <input
                type="range"
                min={1}
                max={120}
                step={1}
                value={selectedMinutes}
                onChange={(e) => {
                  const mins = Number(e.target.value)
                  onSelectMinutes(mins)
                  if (sleepTimer.active && sleepTimer.mode === 'duration') {
                    onStartDuration(mins)
                  }
                }}
                aria-label="Custom sleep timer duration in minutes"
                className="glass-slider mt-1"
              />
            </div>

            {/* Gentle Fade-Out Toggle */}
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-2.5 pr-3">
                <div className="liquid-glass-interactive flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                  <Sparkles className="h-4 w-4 text-sky-300" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">Gentle 15s Fade-Out</p>
                  <p className="text-[11px] text-white/60">
                    Smoothly fades volume to 0% before pausing, then restores volume
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={sleepTimer.gentleFadeOut}
                aria-label="Toggle gentle fade-out"
                onClick={onToggleFadeOut}
                className={`relative h-7 w-12 shrink-0 rounded-full border border-white/25 p-0.5 transition-colors ${
                  sleepTimer.gentleFadeOut ? 'bg-sky-400/55' : 'bg-white/15'
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className={`block h-5.5 w-5.5 rounded-full bg-white shadow-md ${
                    sleepTimer.gentleFadeOut ? 'ml-auto' : 'mr-auto'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
