import { useCallback, useEffect, useMemo, useRef, type DragEvent } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'
import { withCut } from './rowEdits'
import { withSwapFrame } from './swapHost'
import type { useTableEdit } from './useTableEdit'

/** What a row's handlers read when they run: the table as it was last drawn. */
type TableNow = {
  rows: SimRow[]
  team: Member[]
  table: ReturnType<typeof useTableEdit>
  /** opens a row's Edit popup */
  onOpen: (index: number) => void
}

type Drag = DragEvent<HTMLDivElement>

/**
 * The rows' handlers, each by the row's index. One object for the table's life, so a row is drawn again only when its
 * own data changed (`RowGroup` is memoized: a pick used to draw all of a long rotation's rows again, half a second);
 * a row not drawn again still calls into the table as it is now.
 */
export type RowActions = {
  /** `key`: edits with the same key close together are one undo step (a typed frame) */
  set: (index: number, row: SimRow, key?: string) => void
  /** a picked skill that needs `cut` on the row played before it: both in one edit */
  pick: (index: number, row: SimRow, cut: string | null) => void
  remove: (index: number) => void
  /** its Edit button: its settings open in a box beside it */
  open: (index: number) => void
  swap: (index: number, frame: number | null) => void
  /** its number clicked; Shift selects */
  number: (index: number, shift: boolean) => void
  /** Enter in its skill box */
  enter: (index: number, shift: boolean) => void
  /** its insert line clicked */
  insert: (index: number) => void
  dragStart: (index: number, event: Drag) => void
  dragEnd: (index: number, event: Drag) => void
  dragOver: (index: number, event: Drag) => void
  drop: (index: number, event: Drag) => void
}

/** The handlers on the table as it is at the call. */
function rowActions(now: TableNow): RowActions {
  const edit = (index: number) => now.table.edit(index)
  const change = (next: SimRow[], key?: string) => now.table.apply(next, key)
  return {
    set: (index, row, key) =>
      change(
        now.rows.map((one, at) => (at === index ? row : one)),
        key,
      ),
    pick: (index, row, cut) => change(withCut(now.rows, index, row, cut)),
    remove: (index) => change(now.rows.filter((_, at) => at !== index)),
    open: (index) => now.onOpen(index),
    swap: (index, frame) => change(withSwapFrame(now.rows, index, now.team, frame), `swap ${index}`),
    number: (index, shift) => edit(index).onNumber(shift),
    enter: (index, shift) => edit(index).onEnter(shift),
    insert: (index) => edit(index).onInsert(),
    dragStart: (index, event) => edit(index).handle.onDragStart?.(event),
    dragEnd: (index, event) => edit(index).handle.onDragEnd?.(event),
    dragOver: (index, event) => edit(index).target.onDragOver?.(event),
    drop: (index, event) => edit(index).target.onDrop?.(event),
  }
}

export function useRowActions(table: TableNow): RowActions {
  const now = useRef(table)
  useEffect(() => {
    now.current = table
  })
  const run = useCallback((use: (actions: RowActions) => void) => use(rowActions(now.current)), [])
  return useMemo(
    (): RowActions => ({
      set: (index, row, key) => run((to) => to.set(index, row, key)),
      pick: (index, row, cut) => run((to) => to.pick(index, row, cut)),
      remove: (index) => run((to) => to.remove(index)),
      open: (index) => run((to) => to.open(index)),
      swap: (index, frame) => run((to) => to.swap(index, frame)),
      number: (index, shift) => run((to) => to.number(index, shift)),
      enter: (index, shift) => run((to) => to.enter(index, shift)),
      insert: (index) => run((to) => to.insert(index)),
      dragStart: (index, event) => run((to) => to.dragStart(index, event)),
      dragEnd: (index, event) => run((to) => to.dragEnd(index, event)),
      dragOver: (index, event) => run((to) => to.dragOver(index, event)),
      drop: (index, event) => run((to) => to.drop(index, event)),
    }),
    [run],
  )
}
