import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { positionFor, SCROLL_LANE, SCROLL_TOP, type Axis } from '@/lib/scrollThumb'

function scrollToPointer(axis: Axis, event: PointerEvent, grab: number) {
  const doc = document.documentElement
  if (axis === 'y') {
    const track = window.innerHeight - SCROLL_TOP
    const top = positionFor(window.innerHeight, doc.scrollHeight, event.clientY - SCROLL_TOP - grab, track)
    if (top !== null) window.scrollTo({ top })
    return
  }
  const track = window.innerWidth - SCROLL_LANE
  const left = positionFor(window.innerWidth, doc.scrollWidth, event.clientX - grab, track)
  if (left !== null) window.scrollTo({ left })
}

export function useThumbDrag() {
  const [dragging, setDragging] = useState<Axis | null>(null)
  const grabOffset = useRef(0)

  useEffect(() => {
    if (dragging === null) return
    const onMove = (event: PointerEvent) => scrollToPointer(dragging, event, grabOffset.current)
    const onUp = () => setDragging(null)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [dragging])

  const grab = (axis: Axis, event: ReactPointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    grabOffset.current = axis === 'y' ? event.clientY - box.top : event.clientX - box.left
    setDragging(axis)
    event.preventDefault()
  }

  return { dragging, grab }
}
