import { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CloseIcon } from './icons'
import { usePlayer } from '../context/PlayerContext'

type Props = {
  open: boolean
  onClose: () => void
}

export default function LyricsView({ open, onClose }: Props) {
  const { current, progress, seek } = usePlayer()
  const containerRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)

  const lines = current?.lyrics ?? []

  const activeIndex = useMemo(() => {
    let idx = -1
    for (let i = 0; i < lines.length; i++) {
      if (progress >= lines[i].time) idx = i
      else break
    }
    return idx
  }, [lines, progress])

  useEffect(() => {
    if (open && activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [activeIndex, open])

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop: hides and blocks interaction with content behind */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 z-20 rounded-lg bg-black/80"
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="absolute inset-0 z-20 flex flex-col overflow-hidden rounded-lg"
            style={{
              background: `linear-gradient(160deg, #4a3b3f 0%, #261a1c 45%, #121212 100%)`,
            }}
          >
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-5">
            <div className="flex items-center gap-3">
              {current ? (
                <>
                  <img
                    src={current.cover}
                    alt={current.title}
                    className="h-12 w-12 rounded bg-black/30 object-cover"
                  />
                  <div>
                    <div className="text-[1.05rem] font-bold text-white">{current.title}</div>
                    <div className="text-[0.8125rem] text-white/70">{current.artist}</div>
                  </div>
                </>
              ) : (
                <div className="text-[1.05rem] font-bold text-white">Lyrics</div>
              )}
            </div>
            <button
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Close lyrics"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Lyrics */}
          <div ref={containerRef} className="scroll-area flex-1 overflow-y-auto px-8 pb-24 pt-4">
            <div className="mx-auto max-w-2xl space-y-2">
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
                        color: isActive ? '#ffffff' : isPast ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.55)',
                        scale: isActive ? 1.02 : 1,
                      }}
                      transition={{ duration: 0.25 }}
                      className={`inline-block origin-left py-1 text-[1.75rem] font-extrabold leading-tight tracking-[-0.01em] ${
                        isActive ? '' : 'hover:!text-white/80'
                      }`}
                    >
                      {line.text}
                    </motion.span>
                  </button>
                )
              })}
              {lines.length === 0 && (
                <p className="text-[0.9375rem] font-medium text-white/40">
                  No lyrics currently available.
                </p>
              )}
            </div>
          </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
