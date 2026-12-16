import type { Author } from '@/lib/authors'
import type { CalculationFailure } from '@/lib/calculations'
import type { PublishState, RotationRights } from '@/lib/publishing'
import type { Verification } from '@/lib/verification'
import type { Timing } from '@/lib/sim/timing'

export type Result = { durationFrames: number; totalDamage: number; dps: number; calculatedAt: string }

export type LookupTiming = Pick<Timing, 'swap' | 'cancel' | 'cooldownWindow' | 'reaction' | 'roundTrip'>

/** One team slot as the current copy stores it. */
export type LookupMember = {
  character: number
  sequence: number
  mode: number
  weapon: { id: number; refinement: number } | null
  echo: number | null
  /** the rows that cast its main echo */
  echoCasts: number
  sonatas: { id: number; count: number }[]
}

/** A member's Energy Regen on the stored average build (10000 is 100%). */
export type LookupEnergy = {
  character: number
  /** its casts that cost Energy */
  casts: number
  /** what the echoes must add; null: no Energy Regen fills a cast */
  needed: number | null
  /** the build's echo Energy Regen, its total, its ER rolls and its 3-costs with an ER main stat */
  worn: number
  total: number
  rolls: number
  mains: number
  short: boolean
  /** what Publish says of it: a warning for an ER 3-cost, a refusal, or nothing */
  publish: 'erThreeCost' | 'energyOutOfReach' | null
}

export type Numbers = { totalDamage: number; dps: number; durationFrames: number }

/** A copy's stored result against the engine: `fresh`, made by the build and data running now. */
export type CopyCheck = {
  fresh: boolean
  /** its last check since it was stored; `current`: by the build and data running now */
  check: {
    state: 'same' | 'changed' | 'failed'
    at: string
    current: boolean
    before: Numbers | null
    after: Numbers | null
  } | null
}

/** What names a rotation in every list: its team, its info, who made it. */
export type ListedRow = {
  id: number
  type: string | null
  extraInfo: string | null
  authors: Author[]
  characters: number[]
  state: PublishState
  owner: { id: number; displayName: string; username: string | null } | null
}

/** A saved rotation as `/api/admin/lookup/rotations` lists it; its figures are the current copy's. */
export type LookupRow = ListedRow & {
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  access: RotationRights
  verification: Verification
  result: Result | null
  /** the published copy's; null: not published, or never calculated */
  publishedResult: Result | null
  rowCount: number
  /** the copies whose last calculation failed */
  failures: CalculationFailure[]
  checks: { current: CopyCheck; published?: CopyCheck }
  timing: LookupTiming
  members: LookupMember[]
  energy: LookupEnergy[] | null
}
