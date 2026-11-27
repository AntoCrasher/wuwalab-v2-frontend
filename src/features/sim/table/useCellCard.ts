import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

type Place = { top: number; right: number }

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
 * A row cell's hover card (the Hits and Forte columns): open while the pointer is on the cell, drawn in the body's
 * portal (CharTooltip with `hit-tt`), placed by v1's rule once it has its size.
 */
export function useCellCard(canOpen: boolean) {
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState<Place | null>(null)
  const cell = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    setPlace(
      open && cell.current !== null && box.current !== null ? placeOf(cell.current, box.current) : null,
    )
  }, [open])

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
    onMouseEnter: () => setOpen(canOpen),
    onMouseLeave: () => setOpen(false),
  }
}
