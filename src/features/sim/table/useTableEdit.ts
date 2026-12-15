import { useEffect, useRef, useState, type FocusEvent, type RefObject } from 'react'
import type { Loop } from '@/lib/sim/simLoop'
import type { SimRow } from '@/lib/sim/simTypes'
import { blank, inserted, lineOfRow, removed, type Sheet } from './loopItems'
import { useInsertLine } from './useInsertLine'
import { useRowDrag } from './useRowDrag'
import { useRowEditor } from './useRowEditor'

/** `loop`: the markers the change moved; none: they stay where they are */
export type Change = (rows: SimRow[], key?: string, loop?: Loop) => void

/** What the table's editing gives a row: selection, Enter, the insert line. */
export type RowEdit = {
  className: string
  /** its number clicked; Shift selects */
  onNumber: (shift: boolean) => void
  /** Enter in its skill box */
  onEnter: (shift: boolean) => void
  /** the insert line lit on its top or bottom edge, and its click */
  insert: 'above' | 'below' | null
  onInsert: () => void
}

type FocusAt = { index: number; rows: number }

/**
 * v1's Enter: the row's skill box is focused (which opens its list) once the rows are drawn with `rows` rows, so an
 * inserted row is there first.
 */
function useFocusSkill(rows: number) {
  const pending = useRef<FocusAt | null>(null)
  const [, redraw] = useState(0)
  useEffect(() => {
    const at = pending.current
    if (at === null || at.rows !== rows) {
      return
    }
    pending.current = null
    document
      .querySelector<HTMLInputElement>(`.rot-table-wrap [data-row="${at.index}"] .rot-col-skill input`)
      ?.focus()
  })
  return (index: number, after = rows) => {
    pending.current = { index, rows: after }
    redraw((count) => count + 1)
  }
}

/** The table as its last change left it: a pick and the Enter after it land in one handler, each building on the one before. */
function useLatest(sheet: Sheet, onChange: Change) {
  const { rows, loop } = sheet
  const latest = useRef(sheet)
  useEffect(() => {
    latest.current = { rows, loop }
  }, [rows, loop])
  const apply: Change = (next, key, moved = latest.current.loop) => {
    latest.current = { rows: next, loop: moved }
    onChange(next, key, moved)
  }
  return { latest, apply, commit: (next: Sheet) => apply(next.rows, undefined, next.loop) }
}

type Inserter = {
  latest: RefObject<Sheet>
  commit: (next: Sheet) => void
  select: (range: null) => void
  focusSkill: (index: number, after: number) => void
}

/** Puts a new row right above or under a row, so on that row's side of a marker between them, and goes to its skill. */
function rowInserter({ latest, commit, select, focusSkill }: Inserter) {
  return (index: number, side: 'above' | 'below', character: number) => {
    const now = latest.current
    const gap = lineOfRow(index, now.loop) + (side === 'below' ? 1 : 0)
    const result = inserted(now, gap, [blank(character)])
    commit(result.sheet)
    select(null)
    focusSkill(result.at, now.rows.length + 1)
  }
}

/**
 * The table's editing (v1's row editor): drag, selection, clipboard and undo keys, the insert line, and Enter /
 * Shift+Enter in a skill box. Below the last row the trailing empty row is already the new row: no line there, and
 * Shift+Enter on the last row goes into it.
 */
export function useTableEdit(
  sheet: Sheet,
  onChange: Change,
  history: { undo: () => void; redo: () => void },
) {
  const { rows } = sheet
  const { latest, apply, commit } = useLatest(sheet, onChange)
  const editor = useRowEditor({ sheet, onChange: commit, ...history })
  const press = useRowDrag({ latest, onChange: commit, selection: editor })
  const insert = useInsertLine()
  const focusSkill = useFocusSkill(rows.length)
  const insertBy = rowInserter({ latest, commit, select: editor.select, focusSkill })
  const last = rows.length - 1

  return {
    apply,
    insert,
    /** the trailing empty row's Enter: on to the empty row the pick left */
    emptyEnter: () => focusSkill(latest.current.rows.length, latest.current.rows.length),
    remove: (index: number) => commit(removed(latest.current, { start: index, end: index })),
    /** the mouse down of a row's or a marker's handle: it drags */
    press,
    edit(index: number): RowEdit {
      const character = rows[index]?.character ?? 0
      const side = insert.line?.index === index ? insert.line.side : null
      const lit = side === 'below' && index === last ? null : side
      return {
        className: editor.rowClass(index),
        onNumber: (shift) => editor.numberClick(index, shift),
        onEnter: (shift) =>
          shift && index < last ? insertBy(index, 'below', character) : focusSkill(index + 1),
        insert: lit,
        onInsert: () => insertBy(index, lit ?? 'below', character),
      }
    },
    /** a box of a row focused: the caret, not the selection, is where a paste goes from now on */
    onFocus(event: FocusEvent) {
      if ((event.target as HTMLElement).closest('.rot-row') !== null) {
        editor.select(null)
      }
    },
  }
}
