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

/** Why the cut needs its type: how far it came before, or after, the earliest normal cancel. */
export function reasonOf({ next, earliestCancel }: BlockedCase): string {
  if (earliestCancel === null) {
    return 'Its earliest normal cancel is not known.'
  }
  const early = earliestCancel - next
  return early > 0
    ? `A normal cancel needs ${earliestCancel.toFixed(1)}f, so this is ${early.toFixed(2)}f too early for one.`
    : `It is past the earliest normal cancel (${earliestCancel.toFixed(1)}f).`
}
