export type LyricLine = { time: number; text: string }

export type Song = {
  id: string
  title: string
  artist: string
  album: string
  cover: string
  audio: string
  duration?: number
  lyrics: LyricLine[]
  artistImage?: string
  artistBio?: string
  artistFollowers?: number
  artistVerified?: boolean
  credits?: { name: string; role: string }[]
}

export type ShelfItem = {
  songId: string
  label?: string
  subtitle?: string
  round?: boolean
}

export type Shelf = {
  title: string
  items: ShelfItem[]
  placeholders?: number
}
