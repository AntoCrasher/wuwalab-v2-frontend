import { authorWords, type Author } from '@/lib/authors'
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
  /** only in the moderators' list of everyone's rotations: null there is a system rotation */
  owner?: { id: number; displayName: string } | null
}

export type RailSort = 'count' | 'version'

export type RailGroup = { lead: SiteCharacter; rows: HubRotation[] }

export type HubComp = { key: string; team: SiteCharacter[]; rows: HubRotation[] }

export type HubTab = 'all' | 'draft' | 'edited' | 'published' | 'verified'

/** v1's tabs in its order (hubUtils TABS). */
export const HUB_TABS: readonly { key: HubTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'draft', label: 'Unpublished' },
  { key: 'edited', label: 'Edited' },
  { key: 'published', label: 'Published' },
  { key: 'verified', label: 'Verified' },
]

export const isVerified = (rotation: HubRotation): boolean => rotation.verification.state === 'verified'

/** Verified cuts across Edited and Published: an edited rotation keeps its verification until it is republished. */
export function ofTab(rows: HubRotation[], tab: HubTab): HubRotation[] {
  if (tab === 'all') {
    return rows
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

export const fmtTime = (rotation: HubRotation): string => {
  const frames = shownResult(rotation)?.durationFrames ?? 0
  return frames === 0 ? '—' : `${(Math.min(frames, ROUND_FRAMES) / FPS).toFixed(1)}s`
}

const memberIds = (rotation: HubRotation): number[] =>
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

export const termsOf = (query: string): string[] => query.toLowerCase().split(/\s+/).filter(Boolean)

/** The rows every search term lands somewhere on: id, type, extra info, an author, a character. */
export function filterByTerms(
  rows: HubRotation[],
  terms: string[],
  byId: Map<number, SiteCharacter>,
): HubRotation[] {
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

const byCount = (a: RailGroup, b: RailGroup) =>
  b.rows.length - a.rows.length || a.lead.name.localeCompare(b.lead.name)
const byVersion = (a: RailGroup, b: RailGroup) =>
  b.lead.releaseOrder - a.lead.releaseOrder || a.lead.name.localeCompare(b.lead.name)

/** One rail entry per character on any listed team, with every rotation they are in. */
export function railGroups(
  rows: HubRotation[],
  byId: Map<number, SiteCharacter>,
  sort: RailSort,
): RailGroup[] {
  const map = new Map<number, RailGroup>()
  for (const row of rows) {
    for (const id of new Set(memberIds(row))) {
      const group = map.get(id) ?? { lead: characterOf(byId, id), rows: [] }
      group.rows.push(row)
      map.set(id, group)
    }
  }
  return [...map.values()].sort(sort === 'count' ? byCount : byVersion)
}

/** The shown rows by team, best DPS first, each team's rows best first. */
export function buildComps(shown: HubRotation[], byId: Map<number, SiteCharacter>): HubComp[] {
  const map = new Map<string, HubRotation[]>()
  for (const rotation of shown) {
    const key = rotation.characters.join(',')
    map.set(key, [...(map.get(key) ?? []), rotation])
  }
  return [...map.entries()]
    .map(([key, rows]) => ({
      key,
      rows: [...rows].sort((a, b) => (rowDps(b) ?? -1) - (rowDps(a) ?? -1)),
      team: (rows[0] === undefined ? [] : memberIds(rows[0])).map((id) => characterOf(byId, id)),
      bestDps: Math.max(...rows.map((row) => rowDps(row) ?? 0), 0),
    }))
    .sort((a, b) => b.bestDps - a.bestDps)
}
