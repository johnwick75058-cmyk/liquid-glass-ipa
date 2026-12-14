import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Disc3, FolderOpen, Info, Music2, Search, Sparkles, X } from 'lucide-react'
import type { TrackRecord } from '../types/music.ts'
import { formatFileSizeMb, formatTime } from '../utils/format.ts'
import { MiniWaveform } from './MiniWaveform.tsx'

interface SearchViewProps {
  tracks: TrackRecord[]
  activeTrackId: string | null
  isPlaying: boolean
  isImporting: boolean
  onPlayTrack: (index: number) => void
  onOpenInfo: (track: TrackRecord) => void
  onImportFiles: () => void
  onLoadDemoTracks: () => void
}

type SearchScope = 'all' | 'title' | 'artist' | 'album'

const SCOPES: { id: SearchScope; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'title', label: 'Songs' },
  { id: 'artist', label: 'Artists' },
  { id: 'album', label: 'Albums' },
]

export function SearchView({
  tracks,
  activeTrackId,
  isPlaying,
  isImporting,
  onPlayTrack,
  onOpenInfo,
  onImportFiles,
  onLoadDemoTracks,
}: SearchViewProps) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<SearchScope>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  const uniqueArtists = useMemo(() => {
    const counts = new Map<string, number>()
    for (const t of tracks) {
      if (t.artist) counts.set(t.artist, (counts.get(t.artist) ?? 0) + 1)
    }
    return Array.from(counts.entries()).slice(0, 8)
  }, [tracks])

  const uniqueFormats = useMemo(() => {
    const set = new Set<string>()
    for (const t of tracks) {
      const short = t.formatLabel.split('·')[0].trim()
      if (short) set.add(short)
    }
    return Array.from(set)
  }, [tracks])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const indexed = tracks.map((track, index) => ({ track, index }))
    if (!q) return indexed

    return indexed.filter(({ track }) => {
      if (scope === 'title') return track.title.toLowerCase().includes(q)
      if (scope === 'artist') return track.artist.toLowerCase().includes(q)
      if (scope === 'album') return track.album.toLowerCase().includes(q)
      return (
        track.title.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q) ||
        track.album.toLowerCase().includes(q) ||
        track.fileName.toLowerCase().includes(q) ||
        track.formatLabel.toLowerCase().includes(q)
      )
    })
  }, [tracks, query, scope])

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
            <h1 className="text-[22px] font-bold tracking-tight text-white">Search Music</h1>
            <p className="text-xs text-white/65">Instant offline search across your library</p>
          </div>
          <span className="liquid-glass rounded-full px-2.5 py-1 text-[10px] font-semibold text-white/80 tabular-nums">
            {results.length} {results.length === 1 ? 'match' : 'matches'}
          </span>
        </div>

        {/* Liquid Glass Search Input */}
        <div className="liquid-glass relative flex items-center gap-2.5 overflow-hidden rounded-full px-4 py-3">
          <Search className="relative z-10 h-4 w-4 shrink-0 text-white/75" />
          <input
            ref={inputRef}
            data-testid="music-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Songs, artists, albums, or formats..."
            className="relative z-10 w-full bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search query"
              className="liquid-glass-interactive relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/85"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Scope Filter Pills */}
        {tracks.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 px-0.5">
            {SCOPES.map((item) => {
              const active = scope === item.id
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setScope(item.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'liquid-glass-interactive text-white ring-1 ring-white/45'
                      : 'liquid-glass-dark-capsule text-white/75 hover:text-white'
                  }`}
                >
                  {item.label}
                </motion.button>
              )
            })}
          </div>
        )}

        {/* Quick Discovery Chips (Artists & Formats) when input is empty */}
        {tracks.length > 0 && !query.trim() && (
          <div className="liquid-glass relative overflow-hidden rounded-[22px] p-3.5">
            <div className="relative z-10 flex flex-col gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
                Quick Filters
              </span>
              <div className="flex flex-wrap gap-1.5">
                {uniqueArtists.map(([artist, count]) => (
                  <button
                    key={artist}
                    type="button"
                    onClick={() => {
                      setScope('artist')
                      setQuery(artist)
                    }}
                    className="liquid-glass-dark-capsule flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-white/88 transition-transform active:scale-95"
                  >
                    <Music2 className="h-3 w-3 text-sky-300" />
                    <span>{artist}</span>
                    <span className="text-white/50 tabular-nums">({count})</span>
                  </button>
                ))}
                {uniqueFormats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setScope('all')
                      setQuery(fmt)
                    }}
                    className="liquid-glass-dark-capsule rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-white/75 transition-transform active:scale-95"
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty Library CTA or No Results */}
        {tracks.length === 0 ? (
          <div className="liquid-glass relative overflow-hidden rounded-[24px] p-5 text-center">
            <div className="relative z-10 flex flex-col items-center">
              <Search className="mb-2.5 h-8 w-8 text-white/65" strokeWidth={1.6} />
              <p className="text-sm font-semibold text-white">No Offline Music Yet</p>
              <p className="mt-1 text-xs text-white/65">
                Add audio files or demo tracks to search and jump straight into playback.
              </p>
              <div className="mt-4 flex w-full flex-col gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  disabled={isImporting}
                  onClick={onImportFiles}
                  className="liquid-glass-interactive flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold text-white"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Import from Files</span>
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
        ) : results.length === 0 ? (
          <div className="liquid-glass relative overflow-hidden rounded-[22px] px-4 py-8 text-center">
            <p className="relative z-10 text-xs text-white/70">
              No tracks matched &ldquo;{query.trim()}&rdquo;
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2" data-testid="search-results-list">
            <AnimatePresence initial={false}>
              {results.map(({ track, index }) => {
                const isCurrent = track.id === activeTrackId
                return (
                  <motion.div
                    key={track.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    onClick={() => onPlayTrack(index)}
                    className={`liquid-glass relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-[20px] p-2.5 ${
                      isCurrent ? 'ring-1 ring-white/45' : ''
                    }`}
                  >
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

                    <div className="relative z-10 min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-white">
                        {track.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-white/70">
                        {track.artist} · {track.album}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-white/48">
                        {track.formatLabel} · {formatTime(track.duration)} ·{' '}
                        {formatFileSizeMb(track.fileSize)}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Track info for ${track.title}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onOpenInfo(track)
                      }}
                      className="liquid-glass-interactive relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/85"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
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
