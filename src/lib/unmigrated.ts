import type { Author, FoundUser } from './authors'
import type { RosterCharacter } from './rosterTypes'

/** v1's stored figures of a rotation's published copy. */
export type V1Numbers = {
  dps: number | null
  highDps: number | null
  totalDamage: number | null
  durationFrames: number | null
}

/** A published v1 rotation as `/api/rotations/v1` lists it, under its v1 id. */
export type V1Rotation = {
  id: number
  type: string | null
  extraInfo: string | null
  videoUrl: string | null
  authors: Author[]
  characters: (number | null)[]
  ownerId: number | null
  /** only in the moderators' list of everyone's */
  owner?: FoundUser | null
  createdAt: string
  updatedAt: string
  publishedAt: string
  /** by a moderator, on v1 */
  verified: boolean
  /** published on v1 but kept off its boards */
  withheld: boolean
  numbers: V1Numbers | null
}

/** `unmigrated`: not ported yet; `changed`: ported, and published differently on v1 since. */
export type V1List = { unmigrated: V1Rotation[]; changed: V1Rotation[] }

/**
 * Those whose every character v2 has (one it lacks has no name or portrait to show); `portable`: only those that can be
 * ported, every kit in the sim (`implemented`).
 */
export function withKnownTeams(list: V1List, characters: RosterCharacter[], portable: boolean): V1List {
  const known = new Set(characters.filter((one) => one.implemented || !portable).map(({ id }) => id))
  const isKnown = (rotation: V1Rotation) => rotation.characters.every((id) => id === null || known.has(id))
  return { unmigrated: list.unmigrated.filter(isKnown), changed: list.changed.filter(isKnown) }
}

/** v2's own rotations start above it. */
export const V1_ID_END = 10_000

export const v1ListPath = (all: boolean): string => (all ? '/api/rotations/v1?all=1' : '/api/rotations/v1')

export const v1RotationPath = (id: number): string => `/api/rotations/v1/${id}`

/** A row's cancel: a standard v1 type, or a kit's own one under its own name. */
export type V1Cancel = { type: string; label: string | null }

/** One row of the rotation as v1 has it; a loop marker is a row without an `n`. */
export type V1Action = {
  n: number | null
  marker: 'loopStart' | 'loopEnd' | null
  characterId: number | null
  name: string
  kind: 'ability' | 'echo'
  /** v1 no longer has the ability */
  missing: boolean
  cancel: V1Cancel | null
  swapFrame: number | null
  cancelFrame: number | null
  introCancel: V1Cancel | null
  introCancelFrame: number | null
  holdFrames: number | null
  holdUntil: string | null
}

/** What v1 published since the rotation was ported. */
export type V1Change = {
  publishedAt: string
  /** the id now holds another rotation on v1 */
  anotherRotation: boolean
  actions: { change: 'added' | 'removed'; action: V1Action }[]
  team: { from: (number | null)[]; to: (number | null)[] } | null
  timing: boolean
  details: string[]
}

export type V1Member = {
  characterId: number
  sequence: number
  weapon: { id: number; name: string; refinement: number } | null
}

export type V1Detail = V1Rotation & {
  ported: boolean
  importedAt: string
  /** the rotation on v1's own site */
  v1Url: string
  sharedWith: FoundUser[]
  team: V1Member[]
  timing: Record<string, number>
  actions: V1Action[]
  change: V1Change | null
}
