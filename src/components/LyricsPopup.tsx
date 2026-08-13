import { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CloseIcon, ExpandIcon } from './icons'
import { usePlayer } from '../context/PlayerContext'

type Props = {
  open: boolean
  onClose: () => void
  onExpand: () => void
}

export default function LyricsPopup({ open, onClose, onExpand }: Props) {
  const { current, progress, seek } = usePlayer()
  const popupRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)

  const lines = current?.lyrics ?? []

  // Index of the line whose timestamp has most recently passed — ready to
  // highlight in sync with playback once real timestamped lyrics are loaded.
  const activeIndex = useMemo(() => {
    let idx = -1
    for (let i = 0; i < lines.length; i++) {
      if (progress >= lines[i].time) idx = i
      else break
    }
    return idx
  }, [lines, progress])

  // Dismiss on outside click.
  useEffect(() => {
    if (!open) return
    function handle(e: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    // Defer so the opening click itself doesn't immediately close it.
    const id = window.setTimeout(() => document.addEventListener('mousedown', handle))
    return () => {
      window.clearTimeout(id)
      document.removeEventListener('mousedown', handle)
    }
  }, [open, onClose])

  // Dismiss on Escape.
  useEffect(() => {
    if (!open) return
    function handle(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [open, onClose])

  // Keep the active line in view as playback advances.
  useEffect(() => {
    if (open && activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [activeIndex, open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={popupRef}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="absolute bottom-full right-0 z-30 mb-3 flex h-[340px] w-[360px] flex-col overflow-hidden rounded-xl border border-[#282828] bg-[#181818]"
          role="dialog"
          aria-label="Lyrics"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              {current && (
                <img
                  src={current.cover}
                  alt={current.title}
                  className="h-9 w-9 shrink-0 rounded bg-black/30 object-cover"
                />
              )}
              <div className="min-w-0">
                <div className="truncate text-[0.875rem] font-bold text-white">
                  {current ? current.title : 'Lyrics'}
                </div>
                {current && (
                  <div className="truncate text-[0.75rem] text-white/60">{current.artist}</div>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={onExpand}
                className="grid h-7 w-7 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
                aria-label="Show lyrics full screen"
              >
                <ExpandIcon />
              </button>
              <button
                onClick={onClose}
                className="grid h-7 w-7 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
                aria-label="Close lyrics"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="scroll-area flex-1 overflow-y-auto px-4 py-4">
            {lines.length > 0 ? (
              <div className="space-y-1">
                {lines.map((line, i) => {
                  const isActive = i === activeIndex
                  const isPast = i < activeIndex
                  return (
                    <button
                      key={i}
                      ref={isActive ? activeRef : null}
                      onClick={() => seek(line.time)}
                      className="block w-full text-left"
                    >
                      <motion.span
                        animate={{
                          color: isActive
                            ? '#ffffff'
                            : isPast
                              ? 'rgba(255,255,255,0.4)'
                              : 'rgba(255,255,255,0.55)',
                        }}
                        transition={{ duration: 0.25 }}
                        className={`inline-block py-0.5 text-[1rem] font-bold leading-snug ${
                          isActive ? '' : 'hover:!text-white/80'
                        }`}
                      >
                        {line.text}
                      </motion.span>
                    </button>
                  )
                })}
              </div>
            ) : current ? (
              <p className="pt-2 text-[0.9375rem] font-semibold text-white/50">
                No lyrics available for this track.
              </p>
            ) : (
              // Blank state: skeleton lines until a real song with lyrics is loaded.
              <div className="space-y-3">
                {[0.85, 0.7, 0.6, 0.8, 0.5, 0.65, 0.75].map((w, i) => (
                  <div
                    key={i}
                    className="h-3.5 rounded bg-[#282828]"
                    style={{ width: `${w * 100}%` }}
                  />
                ))}
                <p className="pt-2 text-[0.8125rem] font-medium text-white/40">
                  No lyrics available.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
