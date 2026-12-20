import type { SimRow } from '@/lib/sim/simTypes'

/** the copied rows: kept outside the components, so a copy survives the table drawing anew */
let clipboard: SimRow[] = []

/** The rows Ctrl+V pastes. */
export function copiedRows(): SimRow[] {
  return clipboard
}

/** Makes these the rows Ctrl+V pastes (Ctrl+C on a selection, a loaded preset); rows with no ability are left out. */
export function copyRows(rows: SimRow[]) {
  clipboard = rows.filter((row) => row.ability !== null)
}
