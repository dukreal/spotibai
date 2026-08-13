import { PanelToggleIcon, PauseIcon, PlayIcon } from './icons'
import { usePlayer } from '../context/PlayerContext'

type Props = {
  activeNav: 'home'
  collapsed: boolean
  onToggleCollapsed: () => void
}

export default function Sidebar({ collapsed, onToggleCollapsed }: Props) {
  const { recentlyPlayed, current, isPlaying, playSong, togglePlay, songs } = usePlayer()

  return (
    <aside className="flex min-h-0 flex-col rounded-lg bg-[#121212]">
      {/* Header: toggle + title */}
      <div
        className={`flex items-center px-2 pt-3 pb-2 ${
          collapsed ? 'justify-center' : 'justify-start gap-1'
        }`}
      >
        <button
          onClick={onToggleCollapsed}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#B3B3B3] transition-colors hover:bg-[#1f1f1f] hover:text-white"
          aria-label={collapsed ? 'Expand Your Library' : 'Collapse Your Library'}
        >
          <PanelToggleIcon size={22} direction={collapsed ? 'right' : 'left'} />
        </button>
        {!collapsed && (
          <span className="text-[0.9375rem] font-semibold text-white">Recently Played</span>
        )}
      </div>

      {/* List */}
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {recentlyPlayed.length === 0 ? (
          !collapsed && (
            <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center">
              <p className="text-[0.9375rem] font-semibold text-[#6a6a6a]">Nothing to see here</p>
              <p className="text-[0.8125rem] text-[#535353]">Play something to get started.</p>
            </div>
          )
        ) : (
          recentlyPlayed.map((song) => {
            const isActive = current?.id === song.id
            const showPause = isActive && isPlaying
            const handle = () => (isActive ? togglePlay() : playSong(song, songs))

            return (
              <button
                key={song.id}
                onClick={handle}
                title={`${song.title} — ${song.artist}`}
                className={`group flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-[#1f1f1f] ${
                  collapsed ? 'justify-center' : ''
                }`}
              >
                <div className="relative h-12 w-12 shrink-0">
                  <img
                    src={song.cover}
                    alt={song.title}
                    className="h-12 w-12 rounded bg-[#282828] object-cover"
                  />
                  <span
                    className={`absolute inset-0 grid place-items-center rounded bg-black/40 text-white transition-opacity ${
                      showPause ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {showPause ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
                  </span>
                </div>
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div
                      className={`truncate text-[0.875rem] font-medium ${
                        isActive ? 'text-[#E22134]' : 'text-white'
                      }`}
                    >
                      {song.title}
                    </div>
                    <div className="truncate text-[0.75rem] text-[#B3B3B3]">{song.artist}</div>
                  </div>
                )}
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
