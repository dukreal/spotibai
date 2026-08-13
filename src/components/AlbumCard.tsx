import { motion } from 'framer-motion'
import { PauseIcon, PlayIcon } from './icons'
import { usePlayer } from '../context/PlayerContext'
import type { Song } from '../data/types'

type Props = {
  song: Song
  label?: string
  subtitle?: string
  round?: boolean
}

export default function AlbumCard({ song, label, subtitle, round }: Props) {
  const { current, isPlaying, playSong, togglePlay, songs } = usePlayer()
  const isActive = current?.id === song.id
  const showPause = isActive && isPlaying

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isActive) togglePlay()
    else playSong(song, songs)
  }

  return (
    <motion.div
      className="group relative w-full cursor-pointer rounded-lg p-4"
      initial="rest"
      animate="rest"
      whileHover="hover"
      variants={{
        rest: { backgroundColor: 'transparent' },
        hover: { backgroundColor: '#282828' },
      }}
      transition={{ duration: 0.2 }}
      onClick={handlePlay}
    >
      <div className="relative mb-4">
        <img
          src={song.cover}
          alt={label ?? song.title}
          className={`aspect-square w-full bg-[#282828] object-cover shadow-[0_8px_24px_rgba(0,0,0,0.5)] ${
            round ? 'rounded-full' : 'rounded-md'
          }`}
        />
        <motion.button
          className="absolute bottom-2 right-2 grid h-12 w-12 place-items-center rounded-full bg-[#E22134] text-black shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
          variants={{
            rest: { opacity: showPause ? 1 : 0, y: showPause ? 0 : 8 },
            hover: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.3 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 1 }}
          aria-label={showPause ? 'Pause' : 'Play'}
          onClick={handlePlay}
        >
          {showPause ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
        </motion.button>
      </div>
      <h3 className="mb-1 truncate text-[0.875rem] font-bold text-white">{label ?? song.title}</h3>
      <p className="line-clamp-2 text-[0.75rem] leading-snug text-[#B3B3B3]">
        {subtitle ?? song.artist}
      </p>
    </motion.div>
  )
}
