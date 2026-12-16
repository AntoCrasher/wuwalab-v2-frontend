import { CANCEL_LINES } from '@/lib/sim/cancelNames'
import type { BlockedCancel, BlockedCase, ImportedMember } from '@/lib/sim/runImport'

/** A stopped import: the cancels it needs, the run's team, and the run's local game clock by its frame. */
export type StoppedImport = {
  blocked: BlockedCancel[]
  team: ImportedMember[]
  clock: (frame: number) => number
}

/** One cut as the box shows it. */
export type StoppedCase = { character: number; ability: string; type: string; cut: BlockedCase }

/** Every cut of the run that stops it, in the order they happened. */
export function casesOf(blocked: BlockedCancel[]): StoppedCase[] {
  return blocked
    .flatMap(({ character, ability, type, cases }) => cases.map((cut) => ({ character, ability, type, cut })))
    .toSorted((a, b) => a.cut.start - b.cut.start)
}

/** What a stopped cut is called: a JCC is no cancel type of the menu. */
export const typeLine = (type: string): string =>
  type === 'jcc' ? 'Jump Cancel Cancel' : (CANCEL_LINES[type] ?? type)

/** Why the cut needs its type; a JCC's switch is on the hit it was done in. */
export function whyStopped({ type, cut }: StoppedCase): string {
  return type === 'jcc' ? 'JCC is off for the hit it was done in.' : reasonOf(cut)
}

/** Why the cut needs its type: how far it came before, or after, the earliest normal cancel. */
function reasonOf({ next, earliestCancel }: BlockedCase): string {
  if (earliestCancel === null) {
    return 'Its earliest normal cancel is not known.'
  }
  const early = earliestCancel - next
  return early > 0
    ? `A normal cancel needs ${earliestCancel.toFixed(1)}f, so this is ${early.toFixed(2)}f too early for one.`
    : `It is past the earliest normal cancel (${earliestCancel.toFixed(1)}f).`
}
