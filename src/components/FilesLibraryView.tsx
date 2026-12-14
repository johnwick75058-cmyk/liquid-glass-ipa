import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Disc3,
  FolderOpen,
  Info,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import type { TrackRecord } from '../types/music.ts'
import { formatFileSizeMb, formatTime } from '../utils/format.ts'
import { MiniWaveform } from './MiniWaveform.tsx'

interface FilesLibraryViewProps {
  tracks: TrackRecord[]
  activeTrackId: string | null
  isPlaying: boolean
  isImporting: boolean
  importProgressText: string | null
  onImportFiles: () => void
  onLoadDemoTracks: () => void
  onPlayTrack: (index: number) => void
  onOpenInfo: (track: TrackRecord) => void
  onDeleteTrack: (track: TrackRecord) => void
}

export function FilesLibraryView({
  tracks,
  activeTrackId,
  isPlaying,
  isImporting,
  importProgressText,
  onImportFiles,
  onLoadDemoTracks,
  onPlayTrack,
  onOpenInfo,
  onDeleteTrack,
}: FilesLibraryViewProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tracks.map((track, index) => ({ track, index }))
    return tracks
      .map((track, index) => ({ track, index }))
      .filter(
        ({ track }) =>
          track.title.toLowerCase().includes(q) ||
          track.artist.toLowerCase().includes(q) ||
          track.album.toLowerCase().includes(q) ||
          track.fileName.toLowerCase().includes(q),
      )
  }, [tracks, query])

  const allDemosPresent = useMemo(() => {
    const ids = new Set(tracks.map((t) => t.id))
    return (
      ids.has('demo-crimson-velvet-horizon') &&
      ids.has('demo-violet-nocturne-glass') &&
      ids.has('demo-sky-cerulean-drift') &&
      ids.has('demo-sunset-solstice-echo')
    )
  }, [tracks])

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
            <h1 className="text-[22px] font-bold tracking-tight text-white">Offline Files</h1>
            <p className="text-xs text-white/65">
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} stored locally in
              IndexedDB
            </p>
          </div>
          <span className="liquid-glass rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/80">
            100% Offline
          </span>
        </div>

        {/* Action Buttons Card */}
        <div className="liquid-glass relative overflow-hidden rounded-[24px] p-3.5">
          <div className="relative z-10 flex flex-col gap-2.5">
            <motion.button
              type="button"
              data-testid="import-files-btn"
              whileTap={{ scale: 0.98 }}
              disabled={isImporting}
              onClick={onImportFiles}
              className="liquid-glass-interactive flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white"
            >
              <FolderOpen className="h-4 w-4" />
              <span>{isImporting ? importProgressText || 'Importing...' : 'Import from Files'}</span>
            </motion.button>

            <motion.button
              type="button"
              data-testid="load-demo-btn"
              whileTap={{ scale: 0.98 }}
              disabled={isImporting || allDemosPresent}
              onClick={onLoadDemoTracks}
              className={`liquid-glass-dark-capsule flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-medium transition-opacity ${
                allDemosPresent ? 'cursor-default opacity-55' : 'text-white/90'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              <span>
                {allDemosPresent
                  ? '4 Offline Demo Tracks Loaded'
                  : 'Load 4 Offline Demo Tracks'}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Search Input */}
        {tracks.length > 0 && (
          <div className="liquid-glass relative flex items-center gap-2 overflow-hidden rounded-full px-3.5 py-2.5">
            <Search className="relative z-10 h-4 w-4 shrink-0 text-white/60" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search songs, artists, files..."
              className="relative z-10 w-full bg-transparent text-xs text-white placeholder:text-white/45 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="relative z-10 rounded-full p-0.5 text-white/65 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Library List */}
        {filtered.length === 0 ? (
          <div className="liquid-glass relative overflow-hidden rounded-[22px] px-4 py-8 text-center">
            <p className="relative z-10 text-xs text-white/65">
              {tracks.length === 0
                ? 'No local audio tracks yet. Tap "Import from Files" or load the 4 demo synth tracks above.'
                : 'No tracks match your search.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {filtered.map(({ track, index }) => {
                const isCurrent = track.id === activeTrackId
                return (
                  <motion.div
                    key={track.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.2 }}
                    drag="x"
                    dragConstraints={{ left: -90, right: 0 }}
                    dragElastic={0.12}
                    onDragEnd={(_e, info) => {
                      if (info.offset.x < -78) {
                        onDeleteTrack(track)
                      }
                    }}
                    onClick={() => onPlayTrack(index)}
                    className={`liquid-glass relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-[20px] p-2.5 transition-colors ${
                      isCurrent ? 'ring-1 ring-white/45' : ''
                    }`}
                  >
                    {/* Artwork Thumb */}
                    <div className="relative z-10 h-12 w-12 shrink-0 overflow-hidden rounded-[14px] border border-white/20 bg-white/10">
                      {track.coverDataUrl ? (
                        <img
                          src={track.coverDataUrl}
                          alt={track.title}
                          draggable={false}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-white/10">
                          <Disc3 className="h-5 w-5 text-white/70" />
                        </div>
                      )}
                      {isCurrent && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[2px]">
                          <MiniWaveform isPlaying={isPlaying} />
                        </div>
                      )}
                    </div>

                    {/* Track Meta */}
                    <div className="relative z-10 min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-white">
                        {track.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-white/68">
                        {track.artist} · {formatTime(track.duration)}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-white/45">
                        {track.formatLabel} · {formatFileSizeMb(track.fileSize)}
                      </p>
                    </div>

                    {/* Info (i) + Delete Buttons */}
                    <div className="relative z-10 flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        data-testid={`track-info-btn-${index}`}
                        aria-label={`Track info for ${track.title}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          onOpenInfo(track)
                        }}
                        className="liquid-glass-interactive flex h-8 w-8 items-center justify-center rounded-full text-white/85"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        data-testid={`track-delete-btn-${index}`}
                        aria-label={`Delete ${track.title}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteTrack(track)
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-rose-500/25 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
