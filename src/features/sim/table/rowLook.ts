import type { RowData } from './rowData'

/** A row's classes: a Liberation, its tint (an error, a note's kind), its second form; `extra`: the table's own. */
export function rowClass(full: string, { errors, warnings, dark }: RowData, extra: string): string {
  const lib = full.startsWith('Liberation') ? 'rot-row--lib' : ''
  // the row's tint: an error first, then something asked that did not happen, a wait on the character's state, a
  // delay (a cooldown, a window), the build
  const kind = ['warning', 'state', 'delay', 'build'].find((name) =>
    warnings.some((warning) => warning.kind === name),
  )
  const tint = errors.length > 0 ? 'rot-row--error' : kind === undefined ? '' : `rot-row--${kind}`
  return ['rot-row', lib, tint, dark ? 'rot-row--dark' : '', extra].join(' ')
}
