import { AnimatePresence, motion } from 'framer-motion'
import type { GlassSettings, TrackRecord } from '../types/music.ts'

interface AmbientBackgroundProps {
  track: TrackRecord | null
  settings: GlassSettings
}

export function AmbientBackground({ track, settings }: AmbientBackgroundProps) {
  const durationSec = settings.bgCrossfadeMs / 1000
  const layerKey = track ? `${track.id}-${track.coverDataUrl ?? track.accentColor}` : 'empty-ambient'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05070d]"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={layerKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: durationSec, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          {track?.coverDataUrl ? (
            <div
              className="absolute inset-0 bg-cover bg-center will-change-transform"
              style={{
                backgroundImage: `url("${track.coverDataUrl}")`,
                transform: 'scale(1.5)',
                filter: `blur(var(--ambient-blur, ${settings.ambientGlowBlur}px)) saturate(1.5) brightness(var(--ambient-brightness, ${settings.ambientGlowBrightness / 100}))`,
              }}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                transform: 'scale(1.5)',
                background:
                  'radial-gradient(circle at 26% 24%, rgba(56,189,248,0.34), transparent 52%), radial-gradient(circle at 76% 74%, rgba(139,92,246,0.34), transparent 55%), linear-gradient(155deg, #060913 0%, #0b1121 100%)',
                filter: `blur(var(--ambient-blur, ${settings.ambientGlowBlur}px)) saturate(1.5) brightness(var(--ambient-brightness, ${settings.ambientGlowBrightness / 100}))`,
              }}
            />
          )}

          {/* Soft accent radial bloom */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              background: `radial-gradient(circle at 50% 34%, ${track?.accentColor ?? '#38bdf8'}55 0%, transparent 64%)`,
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Deep dark optical vignette for crisp white Liquid Glass contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, rgba(4, 7, 15, 0.14) 0%, rgba(4, 7, 15, 0.56) 66%, rgba(3, 5, 11, 0.84) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{
          background:
            'linear-gradient(180deg, rgba(3, 5, 11, 0) 0%, rgba(3, 5, 11, 0.58) 100%)',
        }}
      />
    </div>
  )
}
