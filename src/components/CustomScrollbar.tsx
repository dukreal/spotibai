import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export default function CustomScrollbar({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState({ height: 0, top: 0, visible: false })
  const [hovering, setHovering] = useState(false)
  const [dragging, setDragging] = useState(false)
  const hideTimer = useRef<number | null>(null)

  const recalc = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const { scrollTop, scrollHeight, clientHeight } = el
    if (scrollHeight <= clientHeight) {
      setThumb((t) => ({ ...t, visible: false }))
      return
    }
    const trackHeight = clientHeight
    const thumbHeight = Math.max((clientHeight / scrollHeight) * trackHeight, 24)
    const maxTop = trackHeight - thumbHeight
    const top = (scrollTop / (scrollHeight - clientHeight)) * maxTop
    setThumb({ height: thumbHeight, top, visible: true })
  }, [])

  useEffect(() => {
    recalc()
    const el = scrollRef.current
    if (!el) return
    const ro = new ResizeObserver(recalc)
    ro.observe(el)
    return () => ro.disconnect()
  }, [recalc])

  const showThenFade = useCallback(() => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current)
  }, [])

  const onScroll = useCallback(() => {
    recalc()
    showThenFade()
  }, [recalc, showThenFade])

  const onThumbMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      setDragging(true)
      const startY = e.clientY
      const startScrollTop = scrollRef.current?.scrollTop ?? 0
      const el = scrollRef.current
      if (!el) return
      const { scrollHeight, clientHeight } = el
      const trackHeight = clientHeight
      const thumbHeight = Math.max((clientHeight / scrollHeight) * trackHeight, 24)
      const maxTop = trackHeight - thumbHeight
      const maxScroll = scrollHeight - clientHeight

      const onMove = (moveEvent: MouseEvent) => {
        const dy = moveEvent.clientY - startY
        const scrollDelta = (dy / maxTop) * maxScroll
        el.scrollTop = startScrollTop + scrollDelta
      }
      const onUp = () => {
        setDragging(false)
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
      }
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onUp)
    },
    [],
  )

  const thumbVisible = thumb.visible && (hovering || dragging)

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <div ref={scrollRef} onScroll={onScroll} className="scroll-area h-full overflow-y-auto">
        {children}
      </div>
      {thumb.visible && (
        <div
          onMouseDown={onThumbMouseDown}
          className="absolute right-0 cursor-pointer transition-opacity duration-150"
          style={{
            top: thumb.top,
            height: thumb.height,
            width: 12,
            borderRadius: 0,
            backgroundColor: dragging ? '#6b6b6b' : '#4d4d4d',
            opacity: thumbVisible ? 1 : 0,
          }}
        />
      )}
    </div>
  )
}