import { useEffect, useState } from 'react'
import { usePlayer } from '../context/PlayerContext'
import { PlayIcon, PauseIcon, ShuffleIcon, MusicNoteIcon } from './icons'
import type { Song } from '../data/types'
import { formatTime } from '../lib/format'

/** Samples an image and returns its average color as an "r, g, b" string. */
function extractDominantColor(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const size = 32
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) return resolve(null)
        ctx.drawImage(img, 0, 0, size, size)
        const { data } = ctx.getImageData(0, 0, size, size)

        let r = 0
        let g = 0
        let b = 0
        let count = 0
        for (let i = 0; i < data.length; i += 4) {
          const alpha = data[i + 3]
          if (alpha < 200) continue
          r += data[i]
          g += data[i + 1]
          b += data[i + 2]
          count++
        }
        if (count === 0) return resolve(null)
        resolve(`${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)}`)
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function VerifiedBadge() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <circle cx="12" cy="12" r="12" fill="#E22134" />
      <path
        d="M7 12.5l3 3 7-7"
        stroke="#000"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function ArtistPage({ artistName, onBack }: { artistName: string; onBack: () => void }) {
  const { songs, current, isPlaying, playSong, togglePlay, toggleShuffle } = usePlayer()

  const artistSongs = songs.filter((s) => s.artist === artistName)
  const ref = artistSongs.find((s) => s.artistImage) ?? artistSongs[0]

  const [rgb, setRgb] = useState<string | null>(null)

  useEffect(() => {
    setRgb(null)
    if (!ref?.artistImage) return
    let cancelled = false
    extractDominantColor(ref.artistImage).then((color) => {
      if (!cancelled) setRgb(color)
    })
    return () => {
      cancelled = true
    }
  }, [ref?.artistImage])

  const isThisArtistPlaying = current && current.artist === artistName && isPlaying

  const handlePlayAll = () => {
    if (isThisArtistPlaying) {
      togglePlay()
    } else if (artistSongs.length > 0) {
      playSong(artistSongs[0], artistSongs)
    }
  }

  return (
    <div>
      {/* Banner */}
      <div
        className="relative w-full overflow-hidden rounded-t-lg px-8 py-12"
        style={{
          background: rgb
            ? `linear-gradient(to bottom, rgb(${rgb}), rgba(${rgb}, 0.6))`
            : 'linear-gradient(to bottom, #282828, #1a1a1a)',
        }}
      >
        <div className="flex items-center gap-6">
          {ref?.artistImage ? (
            <img
              src={ref.artistImage}
              alt={artistName}
              className="h-[160px] w-[160px] shrink-0 rounded-full object-cover shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
            />
          ) : (
            <div className="grid h-[160px] w-[160px] shrink-0 place-items-center rounded-full bg-[#282828] shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
              <MusicNoteIcon size={48} className="text-[#4d4d4d]" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-[3.5rem] font-black leading-none text-white drop-shadow-lg">
              {artistName}
            </h1>
            {ref?.artistVerified && (
              <div className="mt-3 flex items-center gap-2">
                <VerifiedBadge />
                <span className="text-[0.8125rem] font-semibold text-white">Verified Artist</span>
              </div>
            )}
            {typeof ref?.artistFollowers === 'number' && (
              <div className="mt-1 text-[0.875rem] text-white">
                {ref.artistFollowers.toLocaleString()} monthly listeners
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action row */}
      <div
        className="flex items-center gap-6 px-8 py-5"
        style={{
          background: rgb
            ? `linear-gradient(to bottom, rgba(${rgb}, 0.3), transparent)`
            : 'linear-gradient(to bottom, rgba(0,0,0,0.2), transparent)',
        }}
      >
        <button
          onClick={handlePlayAll}
          disabled={artistSongs.length === 0}
          className="grid h-14 w-14 place-items-center rounded-full bg-[#E22134] text-black transition-transform hover:scale-105 active:scale-100 disabled:opacity-40"          aria-label={isThisArtistPlaying ? 'Pause' : 'Play'}
        >
          {isThisArtistPlaying ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
        </button>
        <button
          onClick={toggleShuffle}
          className="text-[#B3B3B3] transition-colors hover:text-white"
          aria-label="Shuffle"
        >
          <ShuffleIcon size={24} />
        </button>
        <button className="rounded-full border border-[#535353] px-4 py-1.5 text-[0.875rem] font-bold text-white transition-colors hover:border-white">
          Follow
        </button>
      </div>

      {/* Song list */}
      <div className="px-8 pb-12">
        <h2 className="mb-3 text-[1.375rem] font-bold text-white">Popular</h2>

        {artistSongs.length === 0 ? (
          <div className="rounded-lg bg-[#181818] p-8 text-center text-[0.875rem] text-[#6a6a6a]">
            No tracks yet for this artist.
          </div>
        ) : (
          <div>
            {artistSongs.map((song, i) => (
              <SongRow key={song.id} index={i + 1} song={song} />
            ))}
          </div>
        )}
      </div>

      {/* Bio — moved to bottom of the page */}
      {ref?.artistBio && (
        <div className="px-8 pb-12">
          <h2 className="mb-3 text-[1.375rem] font-bold text-white">About</h2>
          <p className="max-w-[700px] text-[0.875rem] leading-relaxed text-[#B3B3B3]">
            {ref.artistBio}
          </p>
        </div>
      )}
    </div>
  )
}

function SongRow({ index, song }: { index: number; song: Song }) {
  const { current, isPlaying, playSong, togglePlay, songs } = usePlayer()
  const isThis = current?.id === song.id
  const active = isThis && isPlaying

  const handleClick = () => {
    if (isThis) togglePlay()
    else playSong(song, songs)
  }

  return (
    <div
      onClick={handleClick}
      className={`group grid grid-cols-[24px_1fr_80px] items-center gap-4 rounded-md px-3 py-2 cursor-pointer hover:bg-white/5 ${
        isThis ? 'text-[#E22134]' : 'text-white'
      }`}
    >
      <div className="text-[0.875rem] text-[#B3B3B3] group-hover:hidden">{index}</div>
      <button
        className="hidden text-white group-hover:block"
        aria-label={active ? 'Pause' : 'Play'}
      >
        {active ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
      </button>

      <div className="flex min-w-0 items-center gap-3">
        {song.cover ? (
          <img src={song.cover} alt={song.title} className="h-10 w-10 shrink-0 rounded bg-[#282828] object-cover" />
        ) : (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded bg-[#282828]">
            <MusicNoteIcon size={16} className="text-[#4d4d4d]" />
          </div>
        )}
        <div className="min-w-0">
          <div className={`truncate text-[0.875rem] font-medium ${isThis ? 'text-[#E22134]' : 'text-white'}`}>
            {song.title}
          </div>
          <div className="truncate text-[0.75rem] text-[#B3B3B3]">{song.album}</div>
        </div>
      </div>

      <div className="text-right text-[0.8125rem] tabular-nums text-[#B3B3B3]">
        {formatTime(song.duration ?? 0)}
      </div>
    </div>
  )
}