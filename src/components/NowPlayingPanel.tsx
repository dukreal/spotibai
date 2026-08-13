import { useState } from 'react'
import { MusicNoteIcon } from './icons'
import { usePlayer } from '../context/PlayerContext'
import CustomScrollbar from './CustomScrollbar'

function SkeletonLine({ w = 'w-3/4', h = 'h-3' }: { w?: string; h?: string }) {
  return <div className={`${w} ${h} rounded bg-[#282828]`} />
}

function VerifiedBadge() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <circle cx="12" cy="12" r="12" fill="#1ed760" />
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

function FollowButton() {
  return (
    <button className="shrink-0 rounded-full border border-[#535353] px-4 py-1 text-[0.75rem] font-bold text-white transition-colors hover:border-white">
      Follow
    </button>
  )
}

export default function NowPlayingPanel({ onOpenArtist }: { onOpenArtist?: (name: string) => void }) {
  const { current } = usePlayer()
  const [bioExpanded, setBioExpanded] = useState(false)

  const bio = current?.artistBio ?? 'Follow for updates on new releases and tour dates.'
  const BIO_LIMIT = 58
  const bioIsLong = bio.length > BIO_LIMIT
  const bioPreview = bioIsLong ? bio.slice(0, BIO_LIMIT).trimEnd() : bio

  const credits =
    current?.credits && current.credits.length > 0
      ? current.credits
      : current
        ? [{ name: current.artist, role: 'Main Artist' }]
        : []

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-lg bg-[#121212]">
      <CustomScrollbar className="flex h-full flex-col">
        <div className="flex flex-col">
        {/* Header — static label */}
        <div className="px-4 pt-4 pb-3">
          <h2 className="truncate text-[0.875rem] font-bold text-white">Now Playing</h2>
        </div>

        {/* Album art */}
        <div className="px-4">
          {current ? (
            <img
              src={current.cover}
              alt={current.title}
              className="aspect-square w-full rounded bg-[#282828] object-cover"
            />
          ) : (
            <div className="aspect-square w-full rounded bg-[#282828] grid place-items-center">
              <MusicNoteIcon size={48} className="text-[#4d4d4d]" />
            </div>
          )}
        </div>

        {/* Track info */}
        <div className="px-4 pt-4 pb-3">
          {current ? (
            <>
              <div className="truncate text-[0.9375rem] font-bold text-white">{current.title}</div>
              <div
                onClick={() => onOpenArtist?.(current.artist)}
                className="truncate text-[0.8125rem] text-[#B3B3B3] hover:underline cursor-pointer"
              >
                {current.artist}
              </div>
            </>
          ) : (
            <div className="truncate text-[0.8125rem] text-[#6a6a6a]">Nothing playing</div>
          )}
        </div>

        {/* About the artist */}
        <div className="px-4 pt-3 pb-4">
          {current ? (
            <div className="rounded-lg bg-[#181818] p-4">
              <h3 className="mb-3 text-[0.875rem] font-bold tracking-[0.04em] text-white">
                About the artist
              </h3>

              {current.artistImage ? (
                <img
                  src={current.artistImage}
                  alt={current.artist}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="h-16 w-16 rounded-full bg-[#282828] grid place-items-center">
                  <MusicNoteIcon size={22} className="text-[#4d4d4d]" />
                </div>
              )}

              <div
                onClick={() => onOpenArtist?.(current.artist)}
                className="mt-3 flex cursor-pointer items-center gap-1.5 hover:underline"
              >
                <span className="truncate text-[1rem] font-bold text-white">{current.artist}</span>
                {current.artistVerified && <VerifiedBadge />}
              </div>

              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-[0.8125rem] text-[#B3B3B3]">
                  {typeof current.artistFollowers === 'number'
                    ? `${current.artistFollowers.toLocaleString()} monthly listeners`
                    : 'Listener data unavailable'}
                </span>
                <FollowButton />
              </div>

              <div className="mt-3 text-[0.8125rem] leading-relaxed text-[#B3B3B3]">
                {bioExpanded || !bioIsLong ? bio : `${bioPreview}...`}
                {bioIsLong && (
                  <button
                    onClick={() => setBioExpanded((v) => !v)}
                    className="ml-1 font-semibold text-white hover:underline"
                  >
                    {bioExpanded ? 'See less' : 'See more'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-[#181818] p-4 space-y-3">
              <h3 className="text-[0.875rem] font-bold tracking-[0.04em] text-white">
                About the artist
              </h3>
              <div className="h-16 w-16 rounded-full bg-[#282828]" />
              <SkeletonLine w="w-1/2" h="h-3" />
              <SkeletonLine w="w-full" h="h-2.5" />
              <SkeletonLine w="w-4/5" h="h-2.5" />
            </div>
          )}
        </div>

        {/* Credits */}
        {current && credits.length > 0 && (
          <div className="px-4 pb-6">
            <div className="rounded-lg bg-[#181818] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[0.875rem] font-bold tracking-[0.04em] text-white">Credits</h3>
                <button className="text-[0.75rem] font-bold text-[#B3B3B3] hover:text-white hover:underline">
                  Show all
                </button>
              </div>

              <div className="space-y-4">
                {credits.map((c, i) => (
                  <div key={`${c.name}-${i}`} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-[0.875rem] font-semibold text-white">{c.name}</div>
                      <div className="truncate text-[0.75rem] text-[#B3B3B3]">{c.role}</div>
                    </div>
                    <FollowButton />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      </CustomScrollbar>
    </aside>
  )
}