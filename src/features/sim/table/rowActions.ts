import { useCallback, useLayoutEffect, useMemo, useRef, type MouseEvent } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'
import { withSwapFrame } from './swapHost'
import type { useTableEdit } from './useTableEdit'

/** What a row's handlers read when they run: the table as it was last drawn. */
type TableNow = {
  rows: SimRow[]
  /** the rows' keys (`useRowKeys`) */
  ids: number[]
  team: Member[]
  table: ReturnType<typeof useTableEdit>
  /** opens a row's Edit popup */
  onOpen: (index: number) => void
}

/**
 * The rows' handlers, each by the row's key. One object for the table's life, so a row is drawn again only when its
 * own data changed (`RowGroup` is memoized: a pick used to draw all of a long rotation's rows again, half a second);
 * a row not drawn again still calls into the table as it is now.
 */
export type RowActions = {
  /** where the row is now */
  indexOf: (id: number) => number
  /** `key`: edits with the same key close together are one undo step (a typed frame) */
  set: (id: number, row: SimRow, key?: string) => void
  remove: (id: number) => void
  /** its Edit button: its settings open in a box beside it */
  open: (id: number) => void
  swap: (id: number, frame: number | null) => void
  /** its number clicked; Shift selects */
  number: (id: number, shift: boolean) => void
  /** Enter in its skill box */
  enter: (id: number, shift: boolean) => void
  /** its insert line clicked */
  insert: (id: number) => void
  /** its number pressed: it drags */
  press: (event: MouseEvent<HTMLElement>) => void
}

/** The handlers on the table as it is at the call. */
function rowActions(now: TableNow): RowActions {
  const indexOf = (id: number) => now.ids.indexOf(id)
  const edit = (id: number) => now.table.edit(indexOf(id))
  const change = (next: SimRow[], key?: string) => now.table.apply(next, key)
  return {
    indexOf,
    set: (id, row, key) =>
      change(
        now.rows.map((one, at) => (now.ids[at] === id ? row : one)),
        key,
      ),
    remove: (id) => now.table.remove(indexOf(id)),
    open: (id) => now.onOpen(indexOf(id)),
    swap: (id, frame) => change(withSwapFrame(now.rows, indexOf(id), now.team, frame), `swap ${id}`),
    number: (id, shift) => edit(id).onNumber(shift),
    enter: (id, shift) => edit(id).onEnter(shift),
    insert: (id) => edit(id).onInsert(),
    press: (event) => now.table.press(event),
  }
}

export function useRowActions(table: TableNow): RowActions {
  const now = useRef(table)
  // a layout effect: a new row's place is known before its box is focused and asks for its list
  useLayoutEffect(() => {
    now.current = table
  })
  const run = useCallback(<T>(use: (actions: RowActions) => T) => use(rowActions(now.current)), [])
  return useMemo(
    (): RowActions => ({
      indexOf: (id) => run((to) => to.indexOf(id)),
      set: (id, row, key) => run((to) => to.set(id, row, key)),
      remove: (id) => run((to) => to.remove(id)),
      open: (id) => run((to) => to.open(id)),
      swap: (id, frame) => run((to) => to.swap(id, frame)),
      number: (id, shift) => run((to) => to.number(id, shift)),
      enter: (id, shift) => run((to) => to.enter(id, shift)),
      insert: (id) => run((to) => to.insert(id)),
      press: (event) => run((to) => to.press(event)),
    }),
    [run],
  )
}
