import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HomeFilledIcon } from './icons'

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M10.533 1.279c-5.18 0-9.407 4.227-9.407 9.407 0 5.18 4.227 9.407 9.407 9.407 2.234 0 4.29-.783 5.907-2.082l4.353 4.353a1 1 0 1 0 1.414-1.414l-4.344-4.344a9.39 9.39 0 0 0 2.07-5.92c0-5.18-4.226-9.407-9.4-9.407zm-7.407 9.407a7.407 7.407 0 1 1 14.814 0 7.407 7.407 0 0 1-14.814 0z" />
    </svg>
  )
}

function WordmarkIcon() {
  return (
    <svg width="108" height="27" viewBox="0 0 108 27" fill="none">
      {/* Circle with play-like mark — flipped upside down */}
      <g transform="translate(0, 27) scale(1, -1)">
        <circle cx="13.5" cy="13.5" r="13.5" fill="#E22134" />
        <path d="M8 10.5c3.5-1.2 7.5-1.2 10.5 0M8.5 13.5c3-1 6.5-1 9.5 0M9.5 16.5c2.5-.8 5.5-.8 7.5 0" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* Wordmark text — made bigger */}
      <text x="31" y="20" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="20" fill="white" letterSpacing="-0.3">
        Spotibai
      </text>
    </svg>
  )
}

function ProfileDropdown({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose])

  const items = ['Profile', 'Settings', 'About']

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -6 }}
      transition={{ duration: 0.12, ease: 'easeOut' }}
      className="absolute right-0 top-full mt-2 w-48 rounded-sm overflow-hidden shadow-2xl z-50"
      style={{ background: '#282828' }}
    >
      {items.map((item, i) => (
        <div
          key={item}
          className="flex items-center justify-between px-4 py-3 text-sm text-white select-none"
          style={{
            cursor: 'default',
            borderBottom: i < items.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none',
          }}
        >
          {item}
        </div>
      ))}
    </motion.div>
  )
}

export default function TopBar() {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <header
      className="flex items-center justify-between gap-4 px-6"
      style={{
        height: 64,
        background: '#000',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
      }}
    >
      {/* Left: wordmark */}
      <div className="flex flex-1 shrink-0 justify-start">
        <WordmarkIcon />
      </div>

      {/* Center: home + search */}
      <div className="flex shrink-0 items-center justify-center gap-2 w-full max-w-[420px]">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#242424] text-white transition-colors hover:bg-[#2a2a2a]"
          aria-label="Home"
          onClick={() => setQuery('')}
        >
          <HomeFilledIcon size={18} />
        </motion.button>

        <div
          className="relative flex flex-1 items-center"
        >
          <span
            className="pointer-events-none absolute left-4 text-[#B3B3B3]"
            style={{ lineHeight: 0 }}
          >
            <SearchIcon />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="What do you want to play?"
            className="h-9 w-full rounded-full bg-[#242424] pl-10 pr-4 text-sm text-white placeholder-[#B3B3B3] outline-none transition-all"
            style={{
              boxShadow: focused ? '0 0 0 2px #fff' : 'none',
            }}
            aria-label="Search"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 text-[#B3B3B3] hover:text-white transition-colors"
              aria-label="Clear search"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3.293 3.293a1 1 0 0 1 1.414 0L12 10.586l7.293-7.293a1 1 0 1 1 1.414 1.414L13.414 12l7.293 7.293a1 1 0 0 1-1.414 1.414L12 13.414l-7.293 7.293a1 1 0 0 1-1.414-1.414L10.586 12 3.293 4.707a1 1 0 0 1 0-1.414z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Right: profile avatar with dropdown */}
      <div className="relative flex flex-1 items-center justify-end">
        <button
          onClick={() => setProfileOpen((v) => !v)}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-black/60 ring-1 ring-white/10 transition-transform hover:scale-105 active:scale-95"
          aria-label="Profile"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#535353] text-[0.9375rem] font-bold text-white">
            P
          </span>
        </button>

        <AnimatePresence>
          {profileOpen && <ProfileDropdown onClose={() => setProfileOpen(false)} />}
        </AnimatePresence>
      </div>
    </header>
  )
}
