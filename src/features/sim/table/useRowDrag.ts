import { useCallback, useEffect, useRef, type MouseEvent, type RefObject } from 'react'
import { followDrag, type DropPlace } from './dragSession'
import {
  lineOfMarker,
  lineOfRow,
  movedMarker,
  movedRows,
  type Marker,
  type Sheet,
  type Span,
} from './loopItems'

type Setup = {
  latest: RefObject<Sheet>
  onChange: (sheet: Sheet) => void
  selection: { range: Span | null; select: (range: Span | null) => void }
}

const markerOf = (line: HTMLElement) => line.dataset.marker as Marker | undefined

/** The drop's place as a gap of the table's lines (`loopItems`). */
function gapOf({ at, side }: DropPlace, { loop }: Sheet): number {
  const marker = markerOf(at)
  const line = marker === undefined ? lineOfRow(Number(at.dataset.row), loop) : lineOfMarker(marker, loop)
  return side === 'below' ? line + 1 : line
}

/** The dragged marker or rows put at the gap. */
function drop({ latest, onChange, selection }: Setup, block: Span | Marker, place: DropPlace) {
  const sheet = latest.current
  const gap = gapOf(place, sheet)
  if (typeof block === 'string') {
    onChange(movedMarker(sheet, block, gap))
    return
  }
  const result = movedRows(sheet, block, gap)
  onChange(result.sheet)
  // a dragged selection stays selected where it lands; a lone Shift anchor would point at another row now
  selection.select(
    selection.range === null ? null : { start: result.at, end: result.at + block.end - block.start },
  )
}

/** What a press on the line drags: the marker, the selection it is in, or the row alone. */
function blockOf(line: HTMLElement, range: Span | null): Span | Marker {
  const marker = markerOf(line)
  const row = Number(line.dataset.row)
  return (
    marker ?? (range !== null && row >= range.start && row <= range.end ? range : { start: row, end: row })
  )
}

function isIn(block: Span | Marker, line: HTMLElement): boolean {
  const row = Number(line.dataset.row)
  return typeof block === 'string' ? line.dataset.marker === block : row >= block.start && row <= block.end
}

/**
 * v1's row reorder (interactions/rowDrag.js): drag a row by its number, dropped above or below the line under the
 * pointer; a selected row takes the whole selection with it. A loop marker is dragged the same way. The returned
 * handler goes on the handle's mouse down.
 */
export function useRowDrag(setup: Setup): (event: MouseEvent<HTMLElement>) => void {
  const now = useRef(setup)
  const cancel = useRef<(() => void) | null>(null)
  useEffect(() => {
    now.current = setup
  })
  useEffect(() => () => cancel.current?.(), [])
  return useCallback((event: MouseEvent<HTMLElement>) => {
    const line = event.currentTarget.closest<HTMLElement>('.rot-row')
    if (event.button !== 0 || event.shiftKey || line === null) {
      return
    }
    const block = blockOf(line, now.current.selection.range)
    cancel.current = followDrag(
      {
        line,
        isDragged: (one) => isIn(block, one),
        onDrop: (place) => drop(now.current, block, place),
      },
      event.nativeEvent,
    )
  }, [])
}
