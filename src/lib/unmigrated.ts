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

/** `unmigrated`: not ported yet; `ported`: every ported one; `changed`: ported, and published differently on v1 since. */
export type V1List = { unmigrated: V1Rotation[]; ported: V1Rotation[]; changed: V1Rotation[] }

/**
 * Those whose every character v2 has (one it lacks has no name or portrait to show); `portable`: only those that can be
 * ported, every kit in the sim (`implemented`).
 */
export function withKnownTeams(list: V1List, characters: RosterCharacter[], portable: boolean): V1List {
  const known = new Set(characters.filter((one) => one.implemented || !portable).map(({ id }) => id))
  const isKnown = (rotation: V1Rotation) => rotation.characters.every((id) => id === null || known.has(id))
  return {
    unmigrated: list.unmigrated.filter(isKnown),
    ported: list.ported.filter(isKnown),
    changed: list.changed.filter(isKnown),
  }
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
  /** inserted by v1 (the Intro after an Outro swap), not entered */
  auto?: boolean
  /** the frame v1's run cast it on, on its game clock; null: v1 kept no run of it */
  start?: number | null
  length?: number | null
  /** the frame v1's run swapped / cut on by itself, where v1's page has that cell */
  usedSwapFrame?: number | null
  usedCancelFrame?: number | null
  /** v1's cells at the row's cast; null: the run never reached it, or v1 kept no run */
  damage?: number | null
  concerto?: number | null
  concertoFull?: boolean | null
  energy?: number | null
  offTune?: number | null
  offTuneFull?: boolean | null
  subs?: V1Sub[] | null
  hits?: V1Tick[] | null
  ns?: V1NsRow[] | null
}

export type V1Tick = { damage: number; type: string; frame?: number }

/** A side skill's damage under the row that set it off. */
export type V1Sub = { label: string; characterId: number | null; total: number; ticks: V1Tick[] }

/** A Negative Status damage row v1 hangs under an action; `index` keys its hit details. */
export type V1NsRow = {
  index: number
  type: string
  typeName: string
  source: string
  sub: string | null
  color: string
  detonation: boolean
  count: number
  damage: number
  characterId: number | null
  triggerCharacterId: number | null
  frame: number
  hits: V1Tick[]
}

/** v1's entry of its NS Breakdown tab. */
export type V1NsEntry = {
  source: string
  status: string
  count: number
  damages: number[]
  charId: number | null
  firstClock?: number
}

/** A hit as v1 calculated it: the formula's parts and the buffs that fed them (passed through as stored). */
export type V1Hit = Record<string, unknown> & { result?: number; abilityName?: string }

/** `/api/rotations/v1/{id}/hits`: by action `n`, by action `n` then sub row, by NS row `index`. */
export type V1Hits = {
  rows: Record<string, V1Hit[]>
  subs: Record<string, V1Hit[][]>
  ns: Record<string, V1Hit[]>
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

/** A column of v1's breakdown: a member, or Misc (`characterId` null); `frames`: its time on field. */
export type V1PartColumn = {
  characterId: number | null
  name: string
  total: number
  frames: number | null
  /** damage by v1's type key (basic_attack, spectro_frazzle, ...) */
  types: Record<string, number>
}

/** The whole run or its loop, as v1's stored result has it. */
export type V1Part = {
  frames: number
  overtimeFrames: number
  damage: number
  columns: V1PartColumn[]
  ns?: V1NsEntry[]
}

export type V1Breakdown = { full: V1Part; loop: V1Part | null }

export type V1Detail = V1Rotation & {
  /** absent until the backend answers it; null: v1 has no saved result */
  breakdown?: V1Breakdown | null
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
