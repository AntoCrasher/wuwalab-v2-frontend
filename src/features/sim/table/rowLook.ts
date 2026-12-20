import type { RowData } from './rowData'

/** the note kinds with a tint of their own (`rowNotes.css`), in the order they win */
const OWN_TINT = ['state', 'delay', 'build', 'late']

/** A note's kind as it is shown: its own, or `warning` (something asked that did not happen). */
export function noteKind(kind: string): string {
  return OWN_TINT.includes(kind) ? kind : 'warning'
}

/** A row's classes: a Liberation, its tint (an error, a note's kind), its second form; `extra`: the table's own. */
export function rowClass(full: string, { errors, warnings, dark }: RowData, extra: string): string {
  const lib = full.startsWith('Liberation') ? 'rot-row--lib' : ''
  // the row's tint: an error first, then something asked that did not happen (every kind with no tint of its own:
  // a skipped Outro, an unread key), a wait on the character's state, a delay (a cooldown, a window), the build
  const kinds = warnings.map((warning) => noteKind(warning.kind))
  const kind = ['warning', ...OWN_TINT].find((name) => kinds.includes(name))
  const tint = errors.length > 0 ? 'rot-row--error' : kind === undefined ? '' : `rot-row--${kind}`
  return ['rot-row', lib, tint, dark ? 'rot-row--dark' : '', extra].join(' ')
}
