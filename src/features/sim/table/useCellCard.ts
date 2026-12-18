import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from 'react'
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

function put(card: HTMLElement, place: Place): void {
  card.style.top = `${place.top}px`
  card.style.right = `${place.right}px`
  card.style.visibility = 'visible'
}

/**
 * Puts the open card by its cell and keeps it there, writing its box's style directly: through React's state the card
 * was drawn and laid out twice each time it opened, and trailed its cell by a render while the page scrolled.
 */
function usePlace(open: boolean, cell: Box, box: Box): void {
  useLayoutEffect(() => {
    if (!open) {
      return
    }
    const follow = () => {
      if (cell.current !== null && box.current !== null) {
        put(box.current, placeOf(cell.current, box.current))
      }
    }
    follow()
    window.addEventListener('scroll', follow, { capture: true, passive: true })
    window.addEventListener('resize', follow)
    return () => {
      window.removeEventListener('scroll', follow, { capture: true })
      window.removeEventListener('resize', follow)
    }
  }, [open, cell, box])
}

/** The card before it is placed: React never changes it, so the place `usePlace` writes stays. */
const UNPLACED: CSSProperties = { top: 0, right: 0, visibility: 'hidden' }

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
  // read only by a cell that keeps its card open: no other cell redraws as the pointer moves between cells
  const covered = useSyncExternalStore(shared.subscribe, () => {
    const up = shared.hovered()
    return keep && canOpen && up !== null && up !== id
  })
  const open = hovered || (keep && canOpen && !covered)
  usePlace(open, cell, box)
  return {
    open,
    cell,
    box,
    style: UNPLACED,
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
