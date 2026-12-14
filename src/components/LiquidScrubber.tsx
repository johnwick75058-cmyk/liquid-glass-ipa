import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { formatTime } from '../utils/format.ts'

interface LiquidScrubberProps {
  currentTime: number
  duration: number
  onSeek: (seconds: number) => void
}

export function LiquidScrubber({ currentTime, duration, onSeek }: LiquidScrubberProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [scrubTime, setScrubTime] = useState<number | null>(null)

  const displayTime = scrubTime !== null ? scrubTime : currentTime
  const safeDuration = duration > 0 ? duration : 0
  const progressPct =
    safeDuration > 0 ? Math.max(0, Math.min(100, (displayTime / safeDuration) * 100)) : 0
  const isScrubbing = scrubTime !== null

  const timeFromClientX = (clientX: number): number => {
    const el = trackRef.current
    if (!el || safeDuration <= 0) return 0
    const rect = el.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)))
    return ratio * safeDuration
  }

  return (
    <div className="w-full select-none">
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Track progress"
        aria-valuemin={0}
        aria-valuemax={Math.round(safeDuration)}
        aria-valuenow={Math.round(displayTime)}
        className="group relative flex h-6 w-full cursor-pointer touch-none items-center"
        onPointerDown={(e) => {
          e.stopPropagation()
          e.currentTarget.setPointerCapture(e.pointerId)
          setScrubTime(timeFromClientX(e.clientX))
        }}
        onPointerMove={(e) => {
          if (scrubTime === null) return
          e.stopPropagation()
          setScrubTime(timeFromClientX(e.clientX))
        }}
        onPointerUp={(e) => {
          if (scrubTime === null) return
          e.stopPropagation()
          const target = timeFromClientX(e.clientX)
          setScrubTime(null)
          onSeek(target)
        }}
        onPointerCancel={() => setScrubTime(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            onSeek(Math.min(safeDuration, currentTime + 5))
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            onSeek(Math.max(0, currentTime - 5))
          }
        }}
      >
        {/* Ultra-thin Liquid Glass Track that swells slightly while scrubbing */}
        <motion.div
          animate={{ height: isScrubbing ? 7 : 4.5 }}
          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
          className="relative w-full overflow-hidden rounded-full bg-white/15"
          style={{
            boxShadow: 'inset 0 1px 1.5px rgba(0,0,0,0.4)',
          }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${progressPct}%`,
              background:
                'linear-gradient(90deg, rgba(var(--track-accent-rgb, 56, 189, 248), 0.78) 0%, rgba(255,255,255,0.96) 100%)',
              boxShadow:
                '0 0 12px rgba(var(--track-accent-rgb, 56, 189, 248), 0.55)',
            }}
          />
        </motion.div>

        {/* iOS 27 Refractive Liquid Droplet Thumb (morphs into clear magnifying capsule on drag) */}
        <motion.div
          animate={
            isScrubbing
              ? { width: 26, height: 18, scale: 1.08 }
              : { width: 11, height: 11, scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 520, damping: 30 }}
          className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${progressPct}%`,
            background: isScrubbing
              ? 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45), rgba(var(--track-accent-rgb, 56, 189, 248), 0.25) 60%, rgba(255,255,255,0.22) 100%)'
              : 'rgba(255,255,255,0.94)',
            backdropFilter: isScrubbing ? 'blur(4px) saturate(240%) brightness(1.3)' : undefined,
            WebkitBackdropFilter: isScrubbing
              ? 'blur(4px) saturate(240%) brightness(1.3)'
              : undefined,
            border: isScrubbing
              ? '1px solid rgba(255,255,255,0.55)'
              : '1px solid rgba(255,255,255,0.4)',
            boxShadow: isScrubbing
              ? '0 6px 18px rgba(0,0,0,0.42), 0 0 14px rgba(var(--track-accent-rgb, 56, 189, 248), 0.45)'
              : '0 1px 6px rgba(0,0,0,0.48)',
          }}
        />

        {/* Floating Live Scrub Time Droplet Tooltip */}
        <AnimatePresence>
          {isScrubbing && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.85 }}
              animate={{ opacity: 1, y: -22, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.85 }}
              transition={{ duration: 0.14 }}
              className="liquid-glass-interactive pointer-events-none absolute top-0 -translate-x-1/2 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white tabular-nums"
              style={{ left: `${Math.max(10, Math.min(90, progressPct))}%` }}
            >
              {formatTime(displayTime)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-0.5 flex items-center justify-between text-[10.5px] font-medium tracking-wide text-white/68 tabular-nums">
        <span>{formatTime(displayTime)}</span>
        <span>{formatTime(safeDuration)}</span>
      </div>
    </div>
  )
}
