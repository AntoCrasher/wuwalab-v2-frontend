import { useEffect, type RefObject } from 'react'
import type { SimHit } from '@/lib/sim/simTypes'
import { cellKey } from './hitBreakdownFormat'
import { useHitDetails } from './hitDetails'

/**
 * A DMG cell under Hit details: whether its hit is the open one (and which), and what the pointer does on it. The
 * wheel goes through the hits only once a click pinned the cell, and a pinned cell keeps the wheel from the page
 * even with one hit (hovering, it scrolls the page); it is a native
 * listener: React's is passive and could not keep the page from scrolling.
 */
export function useHitCell(hits: SimHit[], cell: RefObject<HTMLDivElement | null>) {
  const details = useHitDetails()
  const key = cellKey(hits)
  const usable = details.on && hits.length > 0
  const view = usable && details.view?.key === key ? details.view : null
  const { browse } = details
  const count = hits.length
  const browsing = view?.locked === true

  useEffect(() => {
    const element = cell.current
    if (!browsing || element === null) {
      return
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      browse(key, event.deltaY > 0 ? 1 : -1, count)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [browsing, cell, browse, key, count])

  return {
    usable,
    index: view === null ? null : Math.min(view.index, count - 1),
    locked: view?.locked === true,
    onEnter: () => usable && details.hover(key),
    onLeave: () => usable && details.leave(key),
    onClick: () => usable && details.pin(key),
    close: details.close,
  }
}
