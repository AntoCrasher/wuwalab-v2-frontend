import { ROLL } from '@/lib/echo/energyPlan'
import type { LookupEnergy, LookupRow } from '../lookupTypes'
import { teamSorters } from '../shared/teamColumns'
import type { Cast } from '../shared/cast'
import type { Sorters } from '../shared/useLookupSort'

export type View = 'figures' | 'energy'

/** v1's mark: a Liberation that asks for more ER rolls than this needs an ER 3-cost instead */
export const ROLL_CAP = 3

/** The ER rolls that alone add what the echoes must add; null: no Energy Regen fills the cast. */
export const rollsOf = (energy: LookupEnergy): number | null =>
  energy.needed === null ? null : Math.max(0, Math.ceil(energy.needed / ROLL - 1e-6))

/** The most any member asks (Infinity: one that nothing fills); null: no member has a Liberation that costs Energy. */
export function mostRolls(row: LookupRow): number | null {
  const casting = (row.energy ?? []).filter((one) => one.casts > 0)
  return casting.length === 0 ? null : Math.max(...casting.map((one) => rollsOf(one) ?? Infinity))
}

/** The total Energy Regen the Liberations ask, in percent of the game's 10000. */
export const neededTotal = (energy: LookupEnergy): number =>
  energy.total - energy.worn + Math.max(0, energy.needed ?? 0)

export const whole = (value: number | null | undefined): string =>
  value === null || value === undefined ? '—' : Math.round(value).toLocaleString('en-US')

export const day = (stamp: string | null): string => (stamp === null ? '—' : stamp.slice(0, 10))

export const rotationSorters = (cast: Cast): Sorters<LookupRow> => ({
  ...teamSorters(cast),
  rows: { first: 'desc', value: (row) => row.rowCount },
  damage: { first: 'desc', value: (row) => row.result?.totalDamage ?? null },
  dps: { first: 'desc', value: (row) => row.result?.dps ?? null },
  frames: { first: 'desc', value: (row) => row.result?.durationFrames ?? null },
  created: { first: 'desc', value: (row) => row.createdAt },
  published: { first: 'desc', value: (row) => row.publishedAt },
  updated: { first: 'desc', value: (row) => row.updatedAt },
  rolls: { first: 'desc', value: mostRolls },
})
