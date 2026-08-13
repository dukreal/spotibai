import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Howl } from 'howler'
import songsData from '../data/songs.json'
import type { Song } from '../data/types'

const songs = songsData as Song[]

type RepeatMode = 'off' | 'all' | 'one'

type PlayerState = {
  songs: Song[]
  current: Song | null
  isPlaying: boolean
  progress: number
  duration: number
  volume: number
  shuffle: boolean
  repeat: RepeatMode
  queue: string[]
  liked: string[]
  recentlyPlayed: Song[]
  playSong: (song: Song, queue?: Song[]) => void
  togglePlay: () => void
  next: () => void
  prev: () => void
  seek: (seconds: number) => void
  setVolume: (v: number) => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  toggleLike: (id: string) => void
  removeFromRecent: (id: string) => void
}

const PlayerContext = createContext<PlayerState | null>(null)

const load = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Song | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [realDuration, setRealDuration] = useState(0)
  const [volume, setVolumeState] = useState<number>(() => load('pf:volume', 0.65))
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState<RepeatMode>('off')
  const [queue, setQueue] = useState<string[]>([])
  const [liked, setLiked] = useState<string[]>(() => load('pf:liked', []))
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    const stored = load<string[] | null>('pf:recent', null)
    // Seed with the full catalog on first ever visit so the list isn't empty,
    // and persist it so removals stick across refreshes.
    return stored ?? songs.map((s) => s.id)
  })

  const howlRef = useRef<Howl | null>(null)
  const rafRef = useRef<number | null>(null)
  // Fallback clock for when the audio file is missing, so the UI still advances.
  const simRef = useRef<{ id: number | null; last: number }>({ id: null, last: 0 })

  useEffect(() => localStorage.setItem('pf:liked', JSON.stringify(liked)), [liked])
  useEffect(() => localStorage.setItem('pf:recent', JSON.stringify(recentIds)), [recentIds])
  useEffect(() => localStorage.setItem('pf:volume', JSON.stringify(volume)), [volume])

  const stopClocks = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (simRef.current.id) cancelAnimationFrame(simRef.current.id)
    rafRef.current = null
    simRef.current.id = null
  }, [])

  const tickHowl = useCallback(() => {
    const h = howlRef.current
    if (h && h.playing()) {
      setProgress(h.seek() as number)
      rafRef.current = requestAnimationFrame(tickHowl)
    }
  }, [])

  // Simulated playback clock (no audio file present)
  const startSim = useCallback((duration: number) => {
    simRef.current.last = performance.now()
    const step = (now: number) => {
      const dt = (now - simRef.current.last) / 1000
      simRef.current.last = now
      setProgress((p) => {
        const nextP = p + dt
        if (nextP >= duration) return duration
        return nextP
      })
      simRef.current.id = requestAnimationFrame(step)
    }
    simRef.current.id = requestAnimationFrame(step)
  }, [])

  const advanceRef = useRef<() => void>(() => {})

  const playSong = useCallback(
    (song: Song, list?: Song[]) => {
      stopClocks()
      howlRef.current?.unload()
      setCurrent(song)
      setProgress(0)
      setRealDuration(0)
      setIsPlaying(true)
      if (list) setQueue(list.map((s) => s.id))
      else if (queue.length === 0) setQueue(songs.map((s) => s.id))

      setRecentIds((prev) => [song.id, ...prev.filter((id) => id !== song.id)].slice(0, 20))

      const howl = new Howl({
        src: [song.audio],
        html5: false,
        volume,
        onplay: () => {
          stopClocks()
          setRealDuration(howl.duration() || song.duration || 0)
          rafRef.current = requestAnimationFrame(tickHowl)
        },
        onend: () => advanceRef.current(),
        onloaderror: () => {
          // No real audio file: fall back to a simulated clock.
          stopClocks()
          startSim(song.duration ?? 30)
        },
        onplayerror: () => {
          stopClocks()
          startSim(song.duration ?? 30)
        },
      })
      howlRef.current = howl
      howl.play()
    },
    [queue.length, stopClocks, tickHowl, startSim, volume],
  )

  const orderedQueue = useMemo(() => {
    if (!shuffle) return queue
    const rest = queue.filter((id) => id !== current?.id)
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[rest[i], rest[j]] = [rest[j], rest[i]]
    }
    return current ? [current.id, ...rest] : rest
  }, [queue, shuffle, current])

  const next = useCallback(() => {
    if (!current) return
    const list = orderedQueue
    const idx = list.indexOf(current.id)
    let nextIdx = idx + 1
    if (nextIdx >= list.length) {
      if (repeat === 'off') {
        setIsPlaying(false)
        howlRef.current?.stop()
        stopClocks()
        return
      }
      nextIdx = 0
    }
    const nextSong = songs.find((s) => s.id === list[nextIdx])
    if (nextSong) playSong(nextSong)
  }, [current, orderedQueue, repeat, playSong, stopClocks])

  const prev = useCallback(() => {
    if (!current) return
    if (progress > 3) {
      seek(0)
      return
    }
    const list = orderedQueue
    const idx = list.indexOf(current.id)
    const prevIdx = idx <= 0 ? list.length - 1 : idx - 1
    const prevSong = songs.find((s) => s.id === list[prevIdx])
    if (prevSong) playSong(prevSong)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, orderedQueue, progress, playSong])

  // keep the onend handler pointing at the latest next()/repeat logic
  useEffect(() => {
    advanceRef.current = () => {
      if (repeat === 'one' && current) {
        playSong(current)
      } else {
        next()
      }
    }
  }, [repeat, current, next, playSong])

  const togglePlay = useCallback(() => {
    const h = howlRef.current
    if (!current) return
    if (isPlaying) {
      h?.pause()
      stopClocks()
      setIsPlaying(false)
    } else {
      setIsPlaying(true)
      if (h && h.state() === 'loaded') {
        h.play()
      } else {
        // simulated resume
        startSim(current.duration ?? realDuration ?? 30)
      }
    }
  }, [current, isPlaying, stopClocks, startSim, realDuration])

  const seek = useCallback((seconds: number) => {
    const h = howlRef.current
    if (h && h.state() === 'loaded') h.seek(seconds)
    setProgress(seconds)
  }, [])

  const setVolume = useCallback((v: number) => {
    setVolumeState(v)
    howlRef.current?.volume(v)
  }, [])

  const toggleShuffle = useCallback(() => setShuffle((s) => !s), [])
  const cycleRepeat = useCallback(
    () => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')),
    [],
  )
  const toggleLike = useCallback(
    (id: string) =>
      setLiked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev])),
    [],
  )

  // Stop the sim clock when paused
  useEffect(() => {
    if (!isPlaying && simRef.current.id) {
      cancelAnimationFrame(simRef.current.id)
      simRef.current.id = null
    }
  }, [isPlaying])

  useEffect(() => () => stopClocks(), [stopClocks])

  const removeFromRecent = useCallback(
    (id: string) => setRecentIds((prev) => prev.filter((x) => x !== id)),
    [],
  )

  const recentlyPlayed = useMemo(
    () =>
      recentIds
        .map((id) => songs.find((s) => s.id === id))
        .filter((s): s is Song => Boolean(s)),
    [recentIds],
  )

  const value: PlayerState = {
    songs,
    current,
    isPlaying,
    progress,
    duration: realDuration || current?.duration || 0,
    volume,
    shuffle,
    repeat,
    queue,
    liked,
    recentlyPlayed,
    playSong,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    toggleLike,
    removeFromRecent,
  }

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider')
  return ctx
}
