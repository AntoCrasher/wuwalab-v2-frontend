import { useState, type DragEvent, type HTMLAttributes } from 'react'
import { sendJson } from '@/lib/api'
import { toastError } from '@/ui'

type RowDrag = HTMLAttributes<HTMLDivElement> & { draggable: boolean }

/** Where a drag would land: above or below the row under the pointer (its top or bottom half). */
export type DropSide = 'above' | 'below'

/** The dragged row placed above or below the row it is dropped on (where the drop line shows), dragged up or down. */
export function movedOrder(ids: number[], dragged: number, target: number, side: DropSide): number[] {
  if (!ids.includes(dragged) || !ids.includes(target) || dragged === target) {
    return ids
  }
  const next = ids.filter((id) => id !== dragged)
  next.splice(next.indexOf(target) + (side === 'below' ? 1 : 0), 0, dragged)
  return next.every((id, index) => id === ids[index]) ? ids : next
}

function sideOf(event: DragEvent): DropSide {
  const box = event.currentTarget.getBoundingClientRect()
  return event.clientY < box.top + box.height / 2 ? 'above' : 'below'
}

/**
 * Drag rows to reorder a list: `ids` in their order now, `url` the endpoint that takes the new order (`PUT {ids}`).
 */
export function useReorder(ids: number[], url: string, onChanged: () => void) {
  const [dragged, setDragged] = useState<number | null>(null)
  const [over, setOver] = useState<{ id: number; side: DropSide } | null>(null)

  function drop(target: number, side: DropSide) {
    const next = dragged === null ? ids : movedOrder(ids, dragged, target, side)
    setDragged(null)
    setOver(null)
    if (next !== ids) {
      sendJson('PUT', url, { ids: next })
        .then(onChanged)
        .catch((failure: unknown) => toastError('Could not save the order', failure))
    }
  }

  function rowDrag(id: number): RowDrag {
    return {
      draggable: true,
      onDragStart: (event: DragEvent) => {
        event.dataTransfer.effectAllowed = 'move'
        setDragged(id)
      },
      onDragOver: (event: DragEvent) => {
        event.preventDefault()
        const side = sideOf(event)
        setOver((now) => (now?.id === id && now.side === side ? now : { id, side }))
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault()
        drop(id, sideOf(event))
      },
      onDragEnd: () => {
        setDragged(null)
        setOver(null)
      },
    }
  }

  /** `dropOf(id)`: where the drop line shows on that row (null: none) */
  const dropOf = (id: number): DropSide | null =>
    dragged !== null && over?.id === id && id !== dragged ? over.side : null

  return { rowDrag, dropOf }
}
