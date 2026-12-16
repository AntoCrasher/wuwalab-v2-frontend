import { authorWords, type Author } from '@/lib/authors'
import type { CalculationFailure } from '@/lib/calculations'
import type { PublishState, RotationRights } from '@/lib/publishing'
import type { SiteCharacter } from '@/lib/siteCharacter'
import type { Verification } from '@/lib/verification'

export type HubResult = {
  durationFrames: number
  totalDamage: number
  dps: number
  calculatedAt: string
}

/** A saved rotation as /api/rotations lists it: the team in slot order, its last result (null: never calculated). */
export type HubRotation = {
  id: number
  /** v1's Difficulty: Solo and Duo by the team's size, else picked or none */
  type: string | null
  extraInfo: string | null
  authors: Author[]
  characters: (number | null)[]
  updatedAt: string
  result: HubResult | null
  state: PublishState
  publishedAt: string | null
  publishedResult: HubResult | null
  access: RotationRights
  verification: Verification
  /** the copies whose last calculation failed; none told to whoever may not edit it */
  failures: CalculationFailure[]
  /** only in the moderators' list of everyone's rotations: null there is a system rotation */
  owner?: { id: number; displayName: string } | null
}

export type RailSort = 'count' | 'version'

/** What the search, the rail and the team groups read of a row. */
export type TeamRow = Pick<HubRotation, 'id' | 'type' | 'extraInfo' | 'authors' | 'characters'>

export type RailGroup<Row extends TeamRow = HubRotation> = { lead: SiteCharacter; rows: Row[] }

export type HubComp<Row extends TeamRow = HubRotation> = {
  key: string
  team: SiteCharacter[]
  rows: Row[]
}

export type HubTab = 'all' | 'draft' | 'edited' | 'published' | 'verified' | 'unmigrated'

/** v1's tabs in its order (hubUtils TABS), then what is left of v1. */
export const HUB_TABS: readonly { key: HubTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'draft', label: 'Unpublished' },
  { key: 'edited', label: 'Edited' },
  { key: 'published', label: 'Published' },
  { key: 'verified', label: 'Verified' },
  { key: 'unmigrated', label: 'Unmigrated' },
]

export const isVerified = (rotation: HubRotation): boolean => rotation.verification.state === 'verified'

export const verifiedHint = (rotation: HubRotation): string | null =>
  isVerified(rotation) ? 'Verified by a moderator' : null

/** Verified cuts across Edited and Published: an edited rotation keeps its verification until it is republished. */
export function ofTab(rows: HubRotation[], tab: HubTab): HubRotation[] {
  if (tab === 'all') {
    return rows
  }
  if (tab === 'unmigrated') {
    return []
  }
  return rows.filter(tab === 'verified' ? isVerified : (row) => row.state === tab)
}

const FPS = 60

/** v1's dpsOf: no figure without a result or a length. */
export const dpsOf = (result: HubResult | null): number | null =>
  result === null || result.durationFrames === 0 ? null : result.dps

/** v1's rule: a published rotation's row shows its published copy. */
const shownResult = (rotation: HubRotation): HubResult | null =>
  rotation.state === 'draft' ? rotation.result : rotation.publishedResult

export const rowDps = (rotation: HubRotation): number | null => dpsOf(shownResult(rotation))

export const fmtNum = (value: number | null): string => {
  if (value === null) {
    return '—'
  }
  if (value >= 999_950) {
    return `${(value / 1e6).toFixed(1)}M`
  }
  return value >= 1e3 ? `${(value / 1e3).toFixed(1)}k` : String(Math.round(value))
}

/** the round's 2:00 in game frames; the hub shows no overtime */
const ROUND_FRAMES = 7200

export const framesText = (frames: number): string =>
  frames === 0 ? '—' : `${(Math.min(frames, ROUND_FRAMES) / FPS).toFixed(1)}s`

export const fmtTime = (rotation: HubRotation): string =>
  framesText(shownResult(rotation)?.durationFrames ?? 0)

const memberIds = (rotation: TeamRow): number[] =>
  rotation.characters.filter((id): id is number => id !== null)

/** v1's lib/rotationTypes: Solo and Duo are a team's size, not a pick. */
export const TEAM_SIZE_TYPES = ['Solo', 'Duo']

export function teamSizeType(rotation: HubRotation): string | null {
  const members = memberIds(rotation).length
  if (members === 1) {
    return 'Solo'
  }
  return members === 2 ? 'Duo' : null
}

export function characterOf(byId: Map<number, SiteCharacter>, id: number): SiteCharacter {
  const character = byId.get(id)
  if (character === undefined) {
    throw new Error(`character ${id} is not in /api/characters`)
  }
  return character
}

const termsOf = (query: string): string[] => query.toLowerCase().split(/\s+/).filter(Boolean)

/** The rows every search term lands somewhere on: id, type, extra info, an author, a character. */
function filterByTerms<Row extends TeamRow>(
  rows: Row[],
  terms: string[],
  byId: Map<number, SiteCharacter>,
): Row[] {
  if (terms.length === 0) {
    return rows
  }
  return rows.filter((rotation) => {
    const text = [
      `#${rotation.id}`,
      rotation.type,
      rotation.extraInfo,
      authorWords(rotation.authors),
      ...memberIds(rotation).map((id) => characterOf(byId, id).name),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return terms.every((term) => text.includes(term))
  })
}

const byCount = (a: RailGroup<TeamRow>, b: RailGroup<TeamRow>) =>
  b.rows.length - a.rows.length || a.lead.name.localeCompare(b.lead.name)
const byVersion = (a: RailGroup<TeamRow>, b: RailGroup<TeamRow>) =>
  b.lead.releaseOrder - a.lead.releaseOrder || a.lead.name.localeCompare(b.lead.name)

/** One rail entry per character on any listed team, with every rotation they are in. */
function railGroups<Row extends TeamRow>(
  rows: Row[],
  byId: Map<number, SiteCharacter>,
  sort: RailSort,
): RailGroup<Row>[] {
  const map = new Map<number, RailGroup<Row>>()
  for (const row of rows) {
    for (const id of new Set(memberIds(row))) {
      const group = map.get(id) ?? { lead: characterOf(byId, id), rows: [] }
      group.rows.push(row)
      map.set(id, group)
    }
  }
  return [...map.values()].sort(sort === 'count' ? byCount : byVersion)
}

/** Who is on the team, whatever their slots: the male and female Rover of an element are one. */
const teamKey = (rotation: TeamRow, byId: Map<number, SiteCharacter>): string =>
  memberIds(rotation)
    .map((id) => characterOf(byId, id).position)
    .sort((a, b) => a - b)
    .join(',')

/** What the search and the rail's pick leave of the rows; a search looks past the pick. */
export function pickedRows<Row extends TeamRow>(
  rows: Row[],
  choice: { query: string; sort: RailSort; leadId: number | 'all' },
  byId: Map<number, SiteCharacter>,
) {
  const terms = termsOf(choice.query)
  const listed = filterByTerms(rows, terms, byId)
  const groups = railGroups(listed, byId, choice.sort)
  const active =
    choice.leadId === 'all' ? null : (groups.find((group) => group.lead.id === choice.leadId) ?? groups[0])
  return {
    terms,
    listed,
    groups,
    selected: active ? active.lead.id : ('all' as const),
    shown: active && terms.length === 0 ? active.rows : listed,
  }
}

/** The rows by team in the order they come, each team's members in its first row's order. */
export function byTeam<Row extends TeamRow>(rows: Row[], byId: Map<number, SiteCharacter>): HubComp<Row>[] {
  const map = new Map<string, Row[]>()
  for (const rotation of rows) {
    const key = teamKey(rotation, byId)
    map.set(key, [...(map.get(key) ?? []), rotation])
  }
  return [...map.entries()].map(([key, own]) => ({
    key,
    rows: own,
    team: (own[0] === undefined ? [] : memberIds(own[0])).map((id) => characterOf(byId, id)),
  }))
}

/** The shown rows by team, the best DPS first. */
export const buildComps = (shown: HubRotation[], byId: Map<number, SiteCharacter>): HubComp[] =>
  byTeam(
    [...shown].sort((a, b) => (rowDps(b) ?? -1) - (rowDps(a) ?? -1)),
    byId,
  )
