import { useState, type DragEvent } from 'react'
import type { SimRow } from '@/lib/simTypes'

type Over = { index: number; side: 'top' | 'bottom' }

function moved(rows: SimRow[], from: number, to: number): SimRow[] {
  const next = [...rows]
  const [row] = next.splice(from, 1)
  if (row !== undefined) {
    next.splice(from < to ? to - 1 : to, 0, row)
  }
  return next
}

/** v1's row reorder: drag a row by its number, dropped above or below the row under the pointer. */
export function useRowDrag(rows: SimRow[], onChange: (rows: SimRow[]) => void) {
  const [from, setFrom] = useState<number | null>(null)
  const [over, setOver] = useState<Over | null>(null)

  const end = () => {
    setFrom(null)
    setOver(null)
  }

  return {
    rowClass: (index: number): string =>
      [from === index ? 'is-dragging' : '', over?.index === index ? `drag-over-${over.side}` : ''].join(' '),
    handle: (index: number) => ({
      draggable: true,
      onDragStart: (event: DragEvent) => {
        event.dataTransfer.effectAllowed = 'move'
        setFrom(index)
      },
      onDragEnd: end,
    }),
    target: (index: number) => ({
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (from === null) {
          return
        }
        event.preventDefault()
        const box = event.currentTarget.getBoundingClientRect()
        setOver({ index, side: event.clientY < box.top + box.height / 2 ? 'top' : 'bottom' })
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault()
        if (from !== null && over !== null) {
          onChange(moved(rows, from, over.side === 'top' ? over.index : over.index + 1))
        }
        end()
      },
    }),
  }
}
