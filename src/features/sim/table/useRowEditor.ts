import { useEffect, useState } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'

export type Range = { start: number; end: number }

/** the copied rows: kept outside the component, so a copy survives the table drawing anew */
let clipboard: SimRow[] = []

type Setup = {
  rows: SimRow[]
  onChange: (rows: SimRow[]) => void
  undo: () => void
  redo: () => void
}

/** The row the caret is in (a row's skill or character box), or null. */
function focusedRow(): number | null {
  const row = document.activeElement?.closest<HTMLElement>('.rot-table-wrap [data-row]')
  const index = row?.dataset.row
  return index === undefined ? null : Number(index)
}

/** Ctrl / Cmd with the key, by its character or its physical key (Caps Lock, other layouts: v1's `shortcut`). */
function shortcut(event: KeyboardEvent, key: string): boolean {
  return (
    (event.ctrlKey || event.metaKey) &&
    (event.key.toLowerCase() === key || event.code === `Key${key.toUpperCase()}`)
  )
}

/**
 * v1's row selection, clipboard and shortcuts (interactions/selection.js, inputHandlers.js): Shift+click a row number
 * sets the anchor, Shift+click another selects the rows between; Ctrl+C copies them, Delete removes them, Ctrl+V
 * pastes after the selection, else after the row the caret is in, else at the bottom, and selects what it pasted, so
 * the next paste goes after it. Ctrl+Z / Ctrl+Y (or Ctrl+Shift+Z) undo and redo outside text boxes.
 */
type Keys = Setup & { range: Range | null; select: (range: Range | null) => void }

/** Where Ctrl+V puts the clipboard: after the selection, else after the row the caret is in, else at the bottom. */
function pasteAt({ rows, range }: Keys): number {
  const caret = focusedRow()
  return range !== null ? range.end + 1 : caret !== null ? Math.min(caret + 1, rows.length) : rows.length
}

/** One key press on the page: undo, redo, copy, paste or delete, when it is one of those and is ours. */
function onRowKey(event: KeyboardEvent, keys: Keys) {
  const { rows, range, onChange, select } = keys
  const target = event.target as HTMLElement | null
  const inPick = target?.classList.contains('rot-ac-input') === true
  const inText = target?.closest('input, textarea, [contenteditable]') != null
  const box = inPick ? (target as HTMLInputElement) : null
  const highlighted = box !== null && box.selectionStart !== box.selectionEnd
  if (shortcut(event, 'z') && !event.shiftKey && !inText) {
    event.preventDefault()
    keys.undo()
  } else if ((shortcut(event, 'y') || (shortcut(event, 'z') && event.shiftKey)) && !inText) {
    event.preventDefault()
    keys.redo()
  } else if (shortcut(event, 'c') && range !== null && (!inText || (inPick && !highlighted))) {
    event.preventDefault()
    clipboard = rows.slice(range.start, range.end + 1).filter((row) => row.ability !== null)
  } else if (shortcut(event, 'v') && clipboard.length > 0 && (!inText || inPick)) {
    event.preventDefault()
    const at = pasteAt(keys)
    onChange([...rows.slice(0, at), ...clipboard, ...rows.slice(at)])
    select({ start: at, end: at + clipboard.length - 1 })
  } else if (event.key === 'Delete' && range !== null && !inText) {
    event.preventDefault()
    onChange(rows.filter((_, index) => index < range.start || index > range.end))
    select(null)
  }
}

export function useRowEditor({ rows, onChange, undo, redo }: Setup) {
  const [anchor, setAnchor] = useState<number | null>(null)
  const [range, setRange] = useState<Range | null>(null)
  const select = (next: Range | null) => {
    setAnchor(null)
    setRange(next)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => onRowKey(event, { rows, range, onChange, undo, redo, select })
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  return {
    range,
    select,
    /** a row number clicked: Shift sets the anchor, then the range; a plain click lets the selection go */
    numberClick(index: number, shift: boolean) {
      if (!shift) {
        select(null)
      } else if (anchor === null) {
        setRange(null)
        setAnchor(index)
      } else {
        select({ start: Math.min(anchor, index), end: Math.max(anchor, index) })
      }
    },
    rowClass(index: number): string {
      if (anchor === index) {
        return 'is-anchor'
      }
      return range !== null && index >= range.start && index <= range.end ? 'is-selected' : ''
    },
  }
}
