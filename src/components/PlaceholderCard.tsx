import { MusicNoteIcon } from './icons'

export default function PlaceholderCard({ round }: { round?: boolean }) {
  return (
    <div className="w-full rounded-lg bg-[#181818] p-4">
      <div
        className={`mb-4 grid aspect-square w-full place-items-center bg-[#282828] ${
          round ? 'rounded-full' : 'rounded-md'
        }`}
      >
        <MusicNoteIcon size={40} className="text-[#4d4d4d]" />
      </div>
      <div className="mb-2 h-4 w-3/4 rounded bg-[#282828]" />
      <div className="h-3 w-1/2 rounded bg-[#242424]" />
    </div>
  )
}
