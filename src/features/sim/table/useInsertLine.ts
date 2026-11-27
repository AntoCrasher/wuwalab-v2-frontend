import { useEffect, useRef, useState, type MouseEvent } from 'react'

export type InsertAt = { index: number; side: 'above' | 'below' }

/** within this share of the character cell's height from its top or bottom edge, that edge's line lights */
const NEAR = 0.25

/**
 * v1's `_onRowsMouseMove` / `_placeInsertLine`: with Shift held, whichever of a row's two lines the pointer is near
 * over its character cell lights (the trailing empty row's excepted); anywhere else none does. Shift pressed or let
 * go re-reads the pointer's last place, so the line comes and goes without moving the mouse.
 */
export function useInsertLine() {
  const [line, setLine] = useState<InsertAt | null>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const shift = useRef(false)

  const place = () => {
    const at = pointer.current
    const hit = at === null || !shift.current ? null : document.elementFromPoint(at.x, at.y)
    if (hit?.closest('.rot-insert') != null) {
      return
    }
    const cell = hit?.closest('.rot-col-char')
    const row = cell?.closest<HTMLElement>('.rot-row[data-row]')
    let next: InsertAt | null = null
    if (cell != null && at !== null && row?.dataset.empty === undefined && row?.dataset.row !== undefined) {
      const box = cell.getBoundingClientRect()
      const near = box.height * NEAR
      const side = at.y - box.top < near ? 'above' : box.bottom - at.y < near ? 'below' : null
      next = side === null ? null : { index: Number(row.dataset.row), side }
    }
    setLine((now) => (now?.index === next?.index && now?.side === next?.side ? now : next))
  }

  useEffect(() => {
    const onShift = (event: KeyboardEvent) => {
      if (event.key === 'Shift') {
        shift.current = event.type === 'keydown'
        place()
      }
    }
    document.addEventListener('keydown', onShift)
    document.addEventListener('keyup', onShift)
    return () => {
      document.removeEventListener('keydown', onShift)
      document.removeEventListener('keyup', onShift)
    }
  })

  return {
    line,
    onMouseMove(event: MouseEvent) {
      pointer.current = { x: event.clientX, y: event.clientY }
      shift.current = event.shiftKey
      place()
    },
    onMouseLeave() {
      pointer.current = null
      setLine(null)
    },
  }
}
