import { useEffect, useRef, useState, type FocusEvent, type HTMLAttributes } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import { useInsertLine } from './useInsertLine'
import { useRowDrag } from './useRowDrag'
import { useRowEditor } from './useRowEditor'

export type Change = (rows: SimRow[], key?: string) => void

/** What the table's editing gives a row: drag, selection, Enter, the insert line. */
export type RowEdit = {
  className: string
  handle: HTMLAttributes<HTMLDivElement>
  target: HTMLAttributes<HTMLDivElement>
  /** its number clicked; Shift selects */
  onNumber: (shift: boolean) => void
  /** Enter in its skill box */
  onEnter: (shift: boolean) => void
  /** the insert line lit on its top or bottom edge, and its click */
  insert: 'above' | 'below' | null
  onInsert: () => void
}

function blank(character: number): SimRow {
  return { character, ability: null, swapFrame: null, cancelFrame: null, cancelType: null }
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

/**
 * The table's editing (v1's row editor): drag, selection, clipboard and undo keys, the insert line, and Enter /
 * Shift+Enter in a skill box. Below the last row the trailing empty row is already the new row: no line there, and
 * Shift+Enter on the last row goes into it.
 */
export function useTableEdit(
  rows: SimRow[],
  onChange: Change,
  history: { undo: () => void; redo: () => void },
) {
  // a pick and the Enter after it land in one handler: each change builds on the one before
  const latest = useRef(rows)
  useEffect(() => {
    latest.current = rows
  }, [rows])
  const apply: Change = (next, key) => {
    latest.current = next
    onChange(next, key)
  }
  const editor = useRowEditor({ rows, onChange: apply, ...history })
  const drag = useRowDrag(rows, apply, editor)
  const insert = useInsertLine()
  const focusSkill = useFocusSkill(rows.length)
  const insertAt = (at: number, character: number) => {
    const now = latest.current
    apply([...now.slice(0, at), blank(character), ...now.slice(at)])
    editor.select(null)
    focusSkill(at, now.length + 1)
  }
  const last = rows.length - 1

  return {
    apply,
    insert,
    /** the trailing empty row's Enter: on to the empty row the pick left */
    emptyEnter: () => focusSkill(latest.current.length, latest.current.length),
    edit(index: number): RowEdit {
      const character = rows[index]?.character ?? 0
      const side = insert.line?.index === index ? insert.line.side : null
      const line = side === 'below' && index === last ? null : side
      return {
        className: [drag.rowClass(index), editor.rowClass(index)].join(' '),
        handle: drag.handle(index),
        target: drag.target(index),
        onNumber: (shift) => editor.numberClick(index, shift),
        onEnter: (shift) => (shift && index < last ? insertAt(index + 1, character) : focusSkill(index + 1)),
        insert: line,
        onInsert: () => insertAt(line === 'above' ? index : index + 1, character),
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
