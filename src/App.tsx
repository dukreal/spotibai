import { useRef, useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import PlayerBar from './components/PlayerBar'
import PlaylistShelf from './components/PlaylistShelf'
import LyricsView from './components/LyricsView'
import NowPlayingPanel from './components/NowPlayingPanel'
import ArtistPage from './components/ArtistPage'
import CustomScrollbar from './components/CustomScrollbar'
import MobileGate from './components/MobileGate'
import { PlayerProvider } from './context/PlayerContext'
import playlists from './data/playlists.json'
import type { Shelf } from './data/types'

const shelves = (playlists as { shelves: Shelf[] }).shelves

export default function App() {
  return (
    <PlayerProvider>
      <MobileGate />
      <div className="hidden md:contents">
        <AppContent />
      </div>
    </PlayerProvider>
  )
}

function AppContent() {
  const [lyricsOpen, setLyricsOpen] = useState(false)
  const [lyricsFull, setLyricsFull] = useState(false)
  const [libraryCollapsed, setLibraryCollapsed] = useState(false)
  const [viewArtist, setViewArtist] = useState<string | null>(null)
  const mainRef = useRef<HTMLElement>(null)

  return (
    <div className="grid h-dvh grid-rows-[auto_1fr_auto] bg-black">
      <TopBar />

      <div
        className={`grid min-h-0 gap-2 px-2 pb-2 pt-2 ${
          libraryCollapsed ? 'grid-cols-[72px_1fr_360px]' : 'grid-cols-[280px_1fr_360px]'
        }`}
      >
        <Sidebar
          activeNav="home"
          collapsed={libraryCollapsed}
          onToggleCollapsed={() => setLibraryCollapsed((v) => !v)}
        />

        <div className="relative min-h-0">
          <main
            ref={mainRef}
            className={`h-full rounded-lg bg-gradient-to-b from-[#1f1f1f] to-[#121212] ${
              lyricsFull ? 'overflow-hidden' : 'overflow-hidden'
            }`}
          >
            <CustomScrollbar className="h-full">
              {viewArtist ? (
                <ArtistPage artistName={viewArtist} onBack={() => setViewArtist(null)} />
              ) : (
                <div className="px-8 pt-6 pb-10">
                  {shelves.map((shelf) => (
                    <PlaylistShelf
                      key={shelf.title}
                      title={shelf.title}
                      items={shelf.items}
                      placeholders={shelf.placeholders}
                    />
                  ))}
                </div>
              )}
            </CustomScrollbar>
          </main>

          <LyricsView open={lyricsFull} onClose={() => setLyricsFull(false)} />
        </div>

        <NowPlayingPanel onOpenArtist={setViewArtist} />
      </div>

      <PlayerBar
        lyricsOpen={lyricsOpen}
        lyricsFull={lyricsFull}
        onToggleLyrics={() => setLyricsOpen((o) => !o)}
        onCloseLyrics={() => setLyricsOpen(false)}
        onExpandLyrics={() => {
          setLyricsOpen(false)
          setLyricsFull(true)
        }}
      />
    </div>
  )
}
