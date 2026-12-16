import type { SimRow } from '@/lib/sim/simTypes'
import { totalOf } from '../simFormat'
import type { Cut } from './frameTips'
import type { RowData } from './rowData'

/** An echo row's cancel cell when its Q plays on the character (`Member.ownEchoRow`), and whether it was cut short. */
export type SemiCut = Cut & { cuts: boolean }

/**
 * The cancel cell of an echo whose Q plays on the character itself (Thousand-Puppet Pavilion): always the frame the
 * next row starts on, typed here. It has no cancel type to pick: the next ability cuts it when it outranks it, else
 * it waits for the echo's length. Null: any other row.
 */
export function semiCutOf(row: SimRow, { member, cancel, casts }: RowData): SemiCut | null {
  if (row.ability === null || row.ability !== member.ownEchoRow) {
    return null
  }
  const cast = casts[0]
  // the last row: nothing takes over, so its length (a typed frame stays as typed)
  const length = cast === undefined || row.cancelFrame !== null ? null : totalOf(cast) - cast.start
  return {
    shown: cancel.shown,
    actual: cancel.actual ?? cancel.next ?? length,
    cuts: cancel.actual !== null,
  }
}

/** The cancel a row shows without one picked: the engine's own walk, or a Cancel that cut such an echo; null: none. */
export function autoCancelOf(row: SimRow, data: RowData): string | null {
  if (semiCutOf(row, data)?.cuts === true) {
    return 'cancel'
  }
  return data.casts.some((cast) => cast.ended === 'walk') ? 'walk' : null
}
