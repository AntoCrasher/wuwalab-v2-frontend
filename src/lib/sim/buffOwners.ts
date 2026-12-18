import { buffIdOf } from './simBuffNames'
import type { SimSpanRow, SimTimeline } from './simTypes'

/** Whose buff a row is: who made it, else who first gave it to its holder, else its holder. */
export function buffOwner(row: SimSpanRow): number {
  return row.instigator ?? row.by ?? row.character
}

/** Whose buff it is, for a buff that counted on the holder's hit: the holder's own copy, else the team's, else the enemy's. */
export type BuffOwners = (holder: number, buff: number) => number | undefined

export function buffOwners(timeline: SimTimeline | null): BuffOwners {
  const held = new Map<string, number>()
  const loose = new Map<number, number>()
  for (const row of timeline?.buffs ?? []) {
    held.set(row.key, buffOwner(row))
  }
  for (const row of [...(timeline?.teamBuffs ?? []), ...(timeline?.enemyBuffs ?? [])]) {
    const id = Number(buffIdOf(row))
    if (!loose.has(id)) {
      loose.set(id, buffOwner(row))
    }
  }
  return (holder, buff) => held.get(`${holder}:${buff}`) ?? loose.get(buff)
}
