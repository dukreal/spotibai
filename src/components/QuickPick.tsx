import { motion } from 'framer-motion'
import { PauseIcon, PlayIcon } from './icons'
import { usePlayer } from '../context/PlayerContext'
import type { Song } from '../data/types'

export default function QuickPick({ song }: { song: Song }) {
  const { current, isPlaying, playSong, togglePlay, songs } = usePlayer()
  const isActive = current?.id === song.id
  const showPause = isActive && isPlaying

  const handle = () => {
    if (isActive) togglePlay()
    else playSong(song, songs)
  }

  return (
    <motion.button
      initial="rest"
      animate="rest"
      whileHover="hover"
      variants={{ rest: { backgroundColor: 'rgba(255,255,255,0.1)' }, hover: { backgroundColor: 'rgba(255,255,255,0.2)' } }}
      onClick={handle}
      className="group relative flex h-[80px] items-center overflow-hidden rounded-[4px] text-left"
    >
      <img src={song.cover} alt={song.title} className="h-full w-[80px] bg-[#282828] object-cover" />
      <span className="flex-1 truncate px-4 text-[1rem] font-bold text-white">{song.title}</span>
      <motion.span
        className="mr-4 grid h-10 w-10 place-items-center rounded-full bg-[#E22134] text-black shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
        variants={{
          rest: { opacity: showPause ? 1 : 0, y: showPause ? 0 : 8 },
          hover: { opacity: 1, y: 0 },
        }}
        transition={{ duration: 0.25 }}
      >
        {showPause ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
      </motion.span>
    </motion.button>
  )
}
