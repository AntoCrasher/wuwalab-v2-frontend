import type { SimRow } from '@/lib/sim/simTypes'
import type { Cut } from './FrameCell'

/** the row that only swaps its character in: no skill of its own */
export const SWAP_IN = 'Swap In'

/** The row with another variant. To or from Hold with no cancel type the frame changes its meaning, so it goes. */
export function withVariant(row: SimRow, variant: string | null): SimRow {
  const turns = row.cancelType === null && (row.variant === 'hold') !== (variant === 'hold')
  return { ...row, variant, cancelFrame: turns ? null : row.cancelFrame }
}

const DASHES = ['dash', 'idash']
const JUMPS = ['jump', 'ijump']

/** Whether the type inserts a Dash or a Jump after the row. */
export function movesAfter(type: string | null): boolean {
  return type !== null && (DASHES.includes(type) || JUMPS.includes(type))
}

/**
 * The row with another cancel type: its frame stays, as the same frame of the row (a cancel, or a wait without a
 * type). The inserted Dash's or Jump's own numbers go with the type that inserted it; a Jump has no cancel type.
 */
export function withCancelType(row: SimRow, cancelType: string | null): SimRow {
  const same = (list: string[]) =>
    cancelType !== null &&
    row.cancelType !== null &&
    list.includes(cancelType) &&
    list.includes(row.cancelType)
  const kept = same(DASHES) || same(JUMPS)
  return {
    ...row,
    cancelType,
    moveFrame: kept ? (row.moveFrame ?? null) : null,
    moveType: kept && same(DASHES) ? (row.moveType ?? null) : null,
  }
}

/**
 * Whether the row's picked cancel did not happen: the next row started at or after the chain window (typed there, or
 * pushed there by a cooldown). A Dash or Jump still moves, so it is never one; a Buffer is about the swap.
 */
export function cancelMissed(row: SimRow, cancel: Cut): boolean {
  const cuts = row.cancelType === 'cancel' || row.cancelType === 'icancel'
  return cuts && cancel.shown && cancel.actual === null && cancel.next !== null && cancel.next !== undefined
}

/** The menu's frame per type: the run's defaults, and for the picked type the frame it really cut on in this run. */
export function menuFrames(row: SimRow, frames: Record<string, number>, cancel: Cut): Record<string, number> {
  const picked = row.cancelType
  return picked === null || cancel.actual === null ? frames : { ...frames, [picked]: cancel.actual }
}

/** The row set; with `cut`, the row played before it (rows with no skill are not played) gets that cancel type. */
export function withCut(rows: SimRow[], index: number, row: SimRow, cut: string | null): SimRow[] {
  const before = cut === null ? -1 : rows.findLastIndex((one, at) => at < index && one.ability !== null)
  return rows.map((one, at) => {
    if (at === index) {
      return row
    }
    return at === before && one.cancelType === null && cut !== null ? withCancelType(one, cut) : one
  })
}
