import { useState, type DragEvent } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import type { Range } from './useRowEditor'

type Over = { index: number; side: 'top' | 'bottom' }

/** The rows with `block` taken out and put back before row `to` (an index of the rows as they were). */
function moved(rows: SimRow[], block: Range, to: number): { rows: SimRow[]; at: number } {
  const count = block.end - block.start + 1
  const taken = rows.slice(block.start, block.end + 1)
  const rest = [...rows.slice(0, block.start), ...rows.slice(block.end + 1)]
  const at = to > block.end ? to - count : Math.min(to, block.start)
  return { rows: [...rest.slice(0, at), ...taken, ...rest.slice(at)], at }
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
  const [over, setOver] = useState<Over | null>(null)

  const end = () => {
    setBlock(null)
    setOver(null)
  }
  const dragged = (index: number) => block !== null && index >= block.start && index <= block.end

  return {
    rowClass: (index: number): string =>
      [dragged(index) ? 'is-dragging' : '', over?.index === index ? `drag-over-${over.side}` : ''].join(' '),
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
        setOver({ index, side: event.clientY < box.top + box.height / 2 ? 'top' : 'bottom' })
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault()
        if (block !== null && over !== null) {
          const result = moved(rows, block, over.side === 'top' ? over.index : over.index + 1)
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
