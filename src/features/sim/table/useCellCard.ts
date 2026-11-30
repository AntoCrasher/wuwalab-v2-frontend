import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { useCellHover } from './cellHover'

type Place = { top: number; right: number }
type Box = RefObject<HTMLDivElement | null>

/** v1's `_positionEnemyTooltip` for a table cell: left of the cell, 6px off, centered on it, kept on screen. */
const GAP = 6

function placeOf(cell: HTMLElement, box: HTMLElement): Place {
  const zoom = parseFloat(document.documentElement.style.zoom) || 1
  const rect = cell.getBoundingClientRect()
  const height = box.offsetHeight * zoom
  const centered = rect.top + rect.height / 2 - height / 2
  const top = Math.max(GAP, Math.min(centered, window.innerHeight - height - GAP))
  return { top: top / zoom, right: (window.innerWidth - rect.left + GAP) / zoom }
}

/**
 * Where the open card sits: by its cell, and kept there. A pinned card was left where it opened while its cell
 * scrolled away; now, whatever scrolls (the page, the table), its box is moved there and then, not through React's
 * state (a render later it trailed the cell), and the state catches up when the scroll ends or the window resizes.
 */
function usePlace(open: boolean, cell: Box, box: Box): Place | null {
  const [place, setPlace] = useState<Place | null>(null)
  useLayoutEffect(() => {
    const placed = () =>
      open && cell.current !== null && box.current !== null ? placeOf(cell.current, box.current) : null
    const settle = () => setPlace(placed())
    settle()
    if (!open) {
      return
    }
    const follow = () => {
      const next = placed()
      if (next !== null && box.current !== null) {
        box.current.style.top = `${next.top}px`
        box.current.style.right = `${next.right}px`
      }
    }
    window.addEventListener('scroll', follow, { capture: true, passive: true })
    window.addEventListener('scrollend', settle, { capture: true })
    window.addEventListener('resize', settle)
    return () => {
      window.removeEventListener('scroll', follow, { capture: true })
      window.removeEventListener('scrollend', settle, { capture: true })
      window.removeEventListener('resize', settle)
    }
  }, [open, cell, box])
  return place
}

/**
 * A row cell's hover card (the Hits and Forte columns): open while the pointer is on the cell, drawn in the body's
 * portal (CharTooltip with `hit-tt`), placed by v1's rule once it has its size. `keep`: it stays open off the cell too
 * (a DMG cell pinned under Hit details), hidden while another cell's card is up (`CellHoverProvider`); `cell`: the
 * cell's ref, when the caller needs it before the card. While open it follows its cell as the page scrolls.
 */
export function useCellCard(canOpen: boolean, keep = false, given?: Box) {
  const [hovered, setHovered] = useState(false)
  const own = useRef<HTMLDivElement>(null)
  const cell = given ?? own
  const box = useRef<HTMLDivElement>(null)
  const [id] = useState(() => ({}))
  const shared = useCellHover()
  const covered = shared.hovered !== null && shared.hovered !== id
  const open = hovered || (keep && canOpen && !covered)
  const place = usePlace(open, cell, box)

  const style: CSSProperties = {
    top: place?.top ?? 0,
    right: place?.right ?? 0,
    visibility: place === null ? 'hidden' : 'visible',
  }
  return {
    open,
    cell,
    box,
    style,
    onMouseEnter: () => {
      setHovered(canOpen)
      if (canOpen) {
        shared.enter(id)
      }
    },
    onMouseLeave: () => {
      setHovered(false)
      shared.leave(id)
    },
  }
}
