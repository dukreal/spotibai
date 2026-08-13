import AlbumCard from './AlbumCard'
import PlaceholderCard from './PlaceholderCard'
import { usePlayer } from '../context/PlayerContext'
import type { ShelfItem } from '../data/types'

type Props = {
  title: string
  items: ShelfItem[]
  placeholders?: number
}

export default function PlaylistShelf({ title, items, placeholders = 6 }: Props) {
  const { songs } = usePlayer()

  const resolved = items
    .map((item) => ({ item, song: songs.find((s) => s.id === item.songId) }))
    .filter((r) => r.song)

  return (
    <section className="mb-2">
      <div className="mb-4 flex items-baseline px-4">
        <h2 className="cursor-pointer text-[1.5rem] font-bold tracking-[-0.02em] text-white hover:underline">
          {title}
        </h2>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-1 pb-2">
        {resolved.length > 0
          ? resolved.map(({ item, song }, i) => (
              <AlbumCard
                key={`${item.songId}-${i}`}
                song={song!}
                label={item.label}
                subtitle={item.subtitle}
                round={item.round}
              />
            ))
          : Array.from({ length: placeholders }).map((_, i) => <PlaceholderCard key={i} />)}
      </div>
    </section>
  )
}
