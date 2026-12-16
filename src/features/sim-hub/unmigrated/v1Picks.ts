import type { SiteCharacter } from '@/lib/siteCharacter'
import type { V1List, V1Rotation } from '@/lib/unmigrated'
import { byTeam, type HubComp } from '../simHubFormat'

/** Which of v1's rotations the tab lists: those left to port, only the verified ones, or the ported ones v1 changed since. */
export const V1_PICKS = ['all', 'verified', 'changed'] as const

export type V1Pick = (typeof V1_PICKS)[number]

export function ofPick(v1: V1List, pick: V1Pick): V1Rotation[] {
  if (pick === 'changed') {
    return v1.changed
  }
  return pick === 'verified' ? v1.unmigrated.filter((one) => one.verified) : v1.unmigrated
}

const dps = (rotation: V1Rotation): number => rotation.numbers?.dps ?? -1

/** The rows by team, the best DPS first. */
export const v1CompsOf = (rows: V1Rotation[], byId: Map<number, SiteCharacter>): HubComp<V1Rotation>[] =>
  byTeam(
    [...rows].sort((a, b) => dps(b) - dps(a)),
    byId,
  )
