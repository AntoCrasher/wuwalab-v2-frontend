import { getJson, sendJson } from '@/lib/api'
import type { Author } from '@/lib/authors'
import type { RotationRights } from '@/lib/publishing'
import type { GeneratedSet } from '@/lib/sim/generateEchoes'
import { decodeBuilds, type CharacterBuild } from '@/lib/sim/simBuild'
import { loopOf, type Loop } from '@/lib/sim/simLoop'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import type { Evaluated } from '../evaluated'
import { paramsOf, type SavedSim } from '../save/savedRotation'
import { decodeRows } from '../simFormat'

/** Which generated echoes each member wears, a digit each in team order: 0 its average set, 1 its high one. */
export type Mix = string

/** `GET /api/rotations/{id}/published` (docs/publishing.md). */
export type Published = {
  id: number
  type: string | null
  extraInfo: string | null
  description: string | null
  videoUrl: string | null
  authors: Author[]
  publishedAt: string
  verified: boolean
  owner: { displayName: string } | null
  sim: SavedSim
  builds: Partial<Record<'avg' | 'high', { sets: Record<string, GeneratedSet> }>> | null
  /** whether its run is stored (docs/publishing.md "Timelines"); not: it has to be recalculated */
  timeline: boolean
  access: RotationRights
}

export const getPublished = (id: number) => getJson<Published>(`/api/rotations/${id}/published`)

/** The run without any echo stats: the fight, which no build changes. */
export const getRun = (id: number) => getJson<SimTimeline>(`/api/rotations/${id}/published/timeline`)

/** What the run gives with these echoes on: every number a build changes. */
export function getFigures(id: number, builds: Map<number, CharacterBuild>): Promise<Evaluated> {
  const sets = [...builds].flatMap(([member, { echoSet }]) =>
    echoSet === null ? [] : [[member, { echoSet }]],
  )
  return sendJson('POST', `/api/rotations/${id}/published/figures`, { builds: Object.fromEntries(sets) })
}

const KINDS = ['avg', 'high'] as const

/** The mixes of the generated sets there are, all average first. */
export function mixesOf({ sim, builds }: Published): Mix[] {
  const digits = KINDS.flatMap((kind, digit) => (builds?.[kind] ? [String(digit)] : []))
  const members = sim.team.filter((id) => id !== null)
  return members.reduce<Mix[]>((mixes) => mixes.flatMap((mix) => digits.map((digit) => mix + digit)), [''])
}

/** A published copy's contents, read as the editor reads a saved rotation's. */
export type Contents = {
  team: (number | null)[]
  builds: Map<number, CharacterBuild>
  rows: SimRow[]
  loop: Loop
}

export function contentsOf({ sim }: Published): Contents {
  const params = paramsOf(sim)
  const rows = decodeRows(params.get('r') ?? '', 0)
  return {
    team: sim.team,
    builds: decodeBuilds(params.get('k') ?? ''),
    rows,
    loop: loopOf(params.get('lp'), rows.length),
  }
}

/** The team's builds wearing the mix's echoes; a member without a generated set wears none. */
export function wearing(
  { team, builds }: Contents,
  published: Published,
  mix: Mix,
): Map<number, CharacterBuild> {
  const members = team.filter((id) => id !== null)
  return new Map(
    [...builds].map(([id, own]) => {
      const build = published.builds?.[KINDS[Number(mix[members.indexOf(id)] ?? 0)] ?? 'avg']
      return [id, { ...own, echoSet: build?.sets[String(id)]?.echoSet ?? null }]
    }),
  )
}
