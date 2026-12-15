/** What decides the Energy Regen a build may wear: a support, or a kit that scales with Energy Regen. */
export type EnergyRole = { support: boolean; erScaler: boolean }

/** How a build pays for a Liberation: its ER 3-costs, whether the Liberation forces one, and whether even the most falls short. */
export type EnergyPlan = { mains: number; forced: boolean; short: boolean }

/** an ER roll and an ER 3-cost's main stat (10000 is 100%), as the publish check has them (docs/publishing.md) */
export const ROLL = 920
export const MAIN = 3200
export const MAX_MAINS = 2

export const rollsOf = (role: EnergyRole) => (role.support ? 5 : 3)

/**
 * How a role pays for the Energy Regen a cast asks of its echoes (v1's `EnergyPlan`): its ER rolls first, then up to
 * two ER 3-costs. A support wears them anyway and an ER scaler wears its first for the damage, so those are not forced.
 */
export function energyPlan(needed: number, role: EnergyRole): EnergyPlan {
  const worn = role.erScaler && !role.support ? 1 : 0
  const past = Math.ceil((needed - rollsOf(role) * ROLL) / MAIN - 1e-6)
  const mains = Math.min(MAX_MAINS, Math.max(worn, past))
  return { mains, forced: !role.support && mains > worn, short: past > MAX_MAINS }
}
