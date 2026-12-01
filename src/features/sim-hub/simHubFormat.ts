export type HubResult = {
  durationFrames: number
  totalDamage: number
  dps: number
  calculatedAt: string
  stale: boolean
}

/** A saved rotation as /api/rotations lists it: the team in slot order, its last result (null: never calculated). */
export type HubRotation = {
  id: number
  /** v1's Difficulty: Solo and Duo by the team's size, else picked or none */
  type: string | null
  extraInfo: string | null
  characters: (number | null)[]
  updatedAt: string
  result: HubResult | null
}

export type HubCharacter = {
  id: number
  name: string
  color: string
  thumb: string | null
  /** higher is newer */
  releaseOrder: number
}

export type RailSort = 'count' | 'version'

export type RailGroup = { lead: HubCharacter; rows: HubRotation[] }

export type HubComp = { key: string; team: HubCharacter[]; rows: HubRotation[] }

const FPS = 60

/** v1's dpsOf: no figure without a result or a length. */
export const rowDps = (rotation: HubRotation): number | null =>
  rotation.result === null || rotation.result.durationFrames === 0 ? null : rotation.result.dps

export const fmtNum = (value: number | null): string => {
  if (value === null) {
    return '—'
  }
  if (value >= 999_950) {
    return `${(value / 1e6).toFixed(1)}M`
  }
  return value >= 1e3 ? `${(value / 1e3).toFixed(1)}k` : String(Math.round(value))
}

/** the round's 2:00 in game frames; what ran past it is overtime */
const ROUND_FRAMES = 7200

const overtimeText = (result: HubResult): string =>
  result.durationFrames > ROUND_FRAMES ? ` +${result.durationFrames - ROUND_FRAMES}f` : ''

export const fmtTime = (rotation: HubRotation): string =>
  rotation.result === null || rotation.result.durationFrames === 0
    ? '—'
    : `${(Math.min(rotation.result.durationFrames, ROUND_FRAMES) / FPS).toFixed(1)}s${overtimeText(rotation.result)}`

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

export function characterOf(byId: Map<number, HubCharacter>, id: number): HubCharacter {
  const character = byId.get(id)
  if (character === undefined) {
    throw new Error(`character ${id} is not in /api/characters`)
  }
  return character
}

export const termsOf = (query: string): string[] => query.toLowerCase().split(/\s+/).filter(Boolean)

/** The rows every search term lands somewhere on: id, type, extra info, a character. */
export function filterByTerms(
  rows: HubRotation[],
  terms: string[],
  byId: Map<number, HubCharacter>,
): HubRotation[] {
  if (terms.length === 0) {
    return rows
  }
  return rows.filter((rotation) => {
    const text = [
      `#${rotation.id}`,
      rotation.type,
      rotation.extraInfo,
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
  byId: Map<number, HubCharacter>,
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
export function buildComps(shown: HubRotation[], byId: Map<number, HubCharacter>): HubComp[] {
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
