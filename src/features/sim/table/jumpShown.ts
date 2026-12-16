import type { SimRow } from '@/lib/sim/simTypes'
import type { RowData } from './rowData'
import { movesAfter, waitOf } from './rowEdits'

/**
 * What a plain Jump row shows after its name, as a variant, when no jump played: the land roll swallowed it, or the
 * next attack replaced it (JCC); never one to pick.
 */
export function jumpVariant(row: SimRow, data: RowData): string | null {
  if (row.ability !== 'Jump' || data.jumpAs === null) {
    return null
  }
  return data.jumpAs === 'rcc' ? 'landroll' : data.jumpAs
}

/** The wait a row with no cancel type shows as a delay: none on a jump that still is a JCC with its typed frame. */
export function shownWait(row: SimRow, data: RowData): number | null {
  return data.jumpAs === 'jcc' ? null : waitOf(row, data.cancelFrames)
}

/** The cancel type a row shows: its own, or what its jump became, RCC or JCC (the row keeps its type). */
export function shownCancel(row: SimRow, data: RowData): string | null {
  return movesAfter(row.cancelType) ? (data.jumpAs ?? row.cancelType) : row.cancelType
}
