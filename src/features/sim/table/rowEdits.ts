import { startVariant } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'
import type { Cut } from './frameTips'

/** the row that only swaps its character in: no skill of its own */
export const SWAP_IN = 'Swap In'

/** The row with another variant. To or from Hold with no cancel type the frame changes its meaning, so it goes. */
export function withVariant(row: SimRow, variant: string | null): SimRow {
  const turns = row.cancelType === null && (row.variant === 'hold') !== (variant === 'hold')
  return { ...row, variant, cancelFrame: turns ? null : row.cancelFrame }
}

/** The row with another ability: it starts with that one's variant, and a summon echo's row has no swap frame. */
export function withAbility(row: SimRow, ability: SimRow['ability'], member: Member): SimRow {
  return {
    ...withVariant(row, startVariant(member.names, ability)),
    ability,
    swapFrame: ability === member.summonRow ? null : row.swapFrame,
  }
}

const DASHES = ['dash', 'idash']
const JUMPS = ['jump', 'ijump']

/** Whether the type inserts a Dash or a Jump after the row. */
export function movesAfter(type: string | null): boolean {
  return type !== null && (DASHES.includes(type) || JUMPS.includes(type))
}

/**
 * The row with another cancel type: its frame stays, with no type too, so picking one again has it back (`waitOf`
 * hides it until then). The inserted Dash's or Jump's own numbers go with the type that inserted it; a Jump has no cancel type.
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
 * The frame typed on a row with no cancel type: null for one before the earliest the next row can start on (`none`),
 * as one left from a removed cancel. One on the earliest frame shows: it starts the next row there, with no reaction time.
 */
export function waitOf(row: SimRow, frames: Record<string, number>): number | null {
  const earliest = row.ability === SWAP_IN ? undefined : frames['none']
  const delays = row.cancelFrame !== null && (earliest === undefined || row.cancelFrame >= earliest)
  return delays ? row.cancelFrame : null
}

/**
 * Whether the row's picked cancel did not happen: the next row started at or after the chain window (typed there, or
 * pushed there by a cooldown). A Dash or Jump still moves, so it is never one; a Buffer is about the swap.
 */
export function cancelMissed(row: SimRow, cancel: Cut): boolean {
  const cuts = row.cancelType === 'cancel' || row.cancelType === 'icancel'
  return cuts && cancel.shown && cancel.actual === null && cancel.next !== null && cancel.next !== undefined
}

/** Whether the row's picked cancel waits: it is the last row's, with no row after it to cut into yet. */
export function cancelPending(row: SimRow, cancel: Cut): boolean {
  return (row.cancelType === 'cancel' || row.cancelType === 'icancel') && cancel.pending === true
}

/** Why the row's cancel chip is grayed (it did nothing, or it waits for a next row); null: it is not. */
export function cancelNote(row: SimRow, cancel: Cut): string | null {
  if (cancelPending(row, cancel)) {
    return 'This cancel waits for the next row: the list of what can follow is worked out at its frame'
  }
  if ((row.cancelType === 'cancel' || row.cancelType === 'icancel') && cancel.moot === true) {
    return 'This cancel changes nothing: the Outro after it starts on its own frame'
  }
  return cancelMissed(row, cancel)
    ? 'This cancel changes nothing: the next row started at or after the frame it starts on without a cancel'
    : null
}

/** The menu's frame per type: the run's defaults, and for the picked type the frame it really cut on in this run. */
export function menuFrames(row: SimRow, frames: Record<string, number>, cancel: Cut): Record<string, number> {
  const picked = row.cancelType
  return picked === null || cancel.actual === null ? frames : { ...frames, [picked]: cancel.actual }
}
