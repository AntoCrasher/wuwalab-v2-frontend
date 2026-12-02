import { useState, type DragEvent } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import type { Range } from './useRowEditor'

/**
 * The rows with `block` taken out and put back before row `to` (an index of the rows as they were). A block that
 * reaches the trailing empty row (index `rows.length`, v1: the empty row dragged up) takes a new empty row with it;
 * left at the bottom it is the trailing row again, so nothing is added.
 */
function moved(given: SimRow[], block: Range, to: number): { rows: SimRow[]; at: number } {
  const spare: SimRow | null =
    block.end >= given.length
      ? {
          character: given.at(-1)?.character ?? 0,
          ability: null,
          swapFrame: null,
          cancelFrame: null,
          cancelType: null,
        }
      : null
  const rows = spare === null ? given : [...given, spare]
  const result = movedIn(rows, block, to)
  return result.rows.at(-1) === spare ? { rows: result.rows.slice(0, -1), at: result.at } : result
}

function movedIn(rows: SimRow[], block: Range, to: number): { rows: SimRow[]; at: number } {
  const count = block.end - block.start + 1
  const taken = rows.slice(block.start, block.end + 1)
  const rest = [...rows.slice(0, block.start), ...rows.slice(block.end + 1)]
  const at = to > block.end ? to - count : Math.min(to, block.start)
  return { rows: [...rest.slice(0, at), ...taken, ...rest.slice(at)], at }
}

/** The drop line a row draws: over the row the block lands before; under the last row for the gap after it. */
function lineClass(gap: number | null, index: number, count: number): string {
  if (gap === index) {
    return 'drag-over-top'
  }
  return gap === count && index === count - 1 ? 'drag-over-bottom' : ''
}

/**
 * v1's row reorder (interactions/rowDrag.js): drag a row by its number, dropped above or below the row under the
 * pointer; a selected row takes the whole selection with it, which stays selected where it lands.
 */
export function useRowDrag(
  rows: SimRow[],
  onChange: (rows: SimRow[]) => void,
  selection: { range: Range | null; select: (range: Range | null) => void },
) {
  const [block, setBlock] = useState<Range | null>(null)
  // the gap the block would land in: before row `gap` (the row count: after the last). One place per gap, whichever
  // of its two rows the pointer is on
  const [gap, setGap] = useState<number | null>(null)

  const end = () => {
    setBlock(null)
    setGap(null)
  }
  const dragged = (index: number) => block !== null && index >= block.start && index <= block.end

  return {
    rowClass: (index: number): string =>
      [dragged(index) ? 'is-dragging' : '', lineClass(gap, index, rows.length)].join(' '),
    handle: (index: number) => ({
      draggable: true,
      onDragStart: (event: DragEvent) => {
        event.dataTransfer.effectAllowed = 'move'
        const { range } = selection
        setBlock(
          range !== null && index >= range.start && index <= range.end ? range : { start: index, end: index },
        )
      },
      onDragEnd: end,
    }),
    target: (index: number) => ({
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (block === null) {
          return
        }
        event.preventDefault()
        const box = event.currentTarget.getBoundingClientRect()
        setGap(event.clientY < box.top + box.height / 2 ? index : index + 1)
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault()
        if (block !== null && gap !== null) {
          const result = moved(rows, block, gap)
          onChange(result.rows)
          // a dragged selection stays selected where it lands; a lone Shift anchor would point at another row now
          selection.select(
            selection.range === null ? null : { start: result.at, end: result.at + block.end - block.start },
          )
        }
        end()
      },
    }),
  }
}
