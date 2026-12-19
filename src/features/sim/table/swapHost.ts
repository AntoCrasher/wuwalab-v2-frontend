import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { SWAP_IN } from './rowEdits'
import type { Member } from '../simTeam'

function isSummon(row: SimRow, team: Member[]): boolean {
  const summon = team.find((member) => member.id === row.character)?.summonRow
  return summon !== null && summon !== undefined && summon === row.ability
}

/**
 * The row that holds the swap frame of the swap after row `index`. A summon echo's Q plays beside the skill before it
 * and has no animation of its own, so it holds none: the swap out of it is the swap out of that skill, counted from
 * that skill's start (the nearest row before it of its character that is no summon). Any other row, or a summon with
 * no such row before it, holds its own.
 */
export function swapHostOf(rows: SimRow[], index: number, team: Member[]): number {
  const row = rows[index]
  if (row === undefined || !isSummon(row, team)) {
    return index
  }
  for (let at = index - 1; at >= 0 && rows[at]?.character === row.character; at--) {
    const before = rows[at]
    if (before !== undefined && !isSummon(before, team)) {
      return at
    }
  }
  return index
}

/**
 * When row `index` only brings its character on field: a Swap In, or a summon echo's Q with no skill before it. The
 * frame of that swap in, which its swap frame and its echo frame count from; undefined: any other row, or no run yet.
 */
export function arrivedAt(
  rows: SimRow[],
  index: number,
  team: Member[],
  timeline: SimTimeline | null,
): number | undefined {
  const row = rows[index]
  const comes =
    row !== undefined &&
    (row.ability === SWAP_IN || (isSummon(row, team) && swapHostOf(rows, index, team) === index))
  return comes ? timeline?.swaps.find((swap) => swap.row === index)?.at : undefined
}

/** The rows with the swap frame of the swap after row `index` set: on the row that holds it (`swapHostOf`). */
export function withSwapFrame(
  rows: SimRow[],
  index: number,
  team: Member[],
  swapFrame: number | null,
): SimRow[] {
  const host = swapHostOf(rows, index, team)
  return rows.map((one, at) => (at === host ? { ...one, swapFrame } : one))
}

/** Whether row `index` is a summon echo's Q with a skill before it to play beside (`swapHostOf`). */
export function besideHost(rows: SimRow[], index: number, team: Member[]): boolean {
  return swapHostOf(rows, index, team) !== index
}

/**
 * The row that takes over from row `index`: the next one, past the summon echo rows of its character (a summon plays
 * beside it and cuts nothing); the index past the last row when there is none.
 */
export function nextAfter(rows: SimRow[], index: number, team: Member[]): number {
  let at = index + 1
  for (let row = rows[at]; row !== undefined && besideHost(rows, at, team); row = rows[at]) {
    at++
  }
  return at
}
