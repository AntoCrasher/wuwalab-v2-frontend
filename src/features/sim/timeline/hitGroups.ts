import type { SimHit, SimTimeline } from '@/lib/sim/simTypes'
import { spanText } from './cardFormat'

/** One ability's hits under the pointer: its row's skill, or the side skill's sub-row name. */
export type HitGroup = { name: string; hits: SimHit[] }

/** Hits of one damage type in a long group, counted as one line. */
export type TypeLine = { type: number | null; count: number; first: number; last: number; damage: number }

/** A group longer than this lists its hits by damage type, so a zoomed-out hover stays short. */
export const LIST_LIMIT = 4

export function damageOf(hit: SimHit, average: boolean): number {
  const value = average ? hit.dmg?.average : hit.dmg?.crit
  return hit.dmg?.kind === 'hurt' && value !== undefined ? value : 0
}

export function sumOf(hits: SimHit[], average: boolean): number {
  return hits.reduce((sum, hit) => sum + damageOf(hit, average), 0)
}

/** The row's first cast: a cancel that moved it on (a dash) keeps the row's own name. */
function nameOf(timeline: SimTimeline, hit: SimHit): string {
  if (hit.sub !== null) {
    return hit.sub
  }
  const cast = timeline.casts.find((one) => one.row === hit.row && one.character === hit.character)
  return cast?.name ?? '—'
}

/** The hits by ability, in the order each first lands. */
export function groupHits(timeline: SimTimeline, hits: SimHit[]): HitGroup[] {
  const groups = new Map<string, HitGroup>()
  for (const hit of [...hits].sort((a, b) => a.at - b.at)) {
    const name = nameOf(timeline, hit)
    const key = `${hit.row ?? ''}|${name}`
    const group = groups.get(key) ?? { name, hits: [] }
    group.hits.push(hit)
    groups.set(key, group)
  }
  return [...groups.values()]
}

export function typeLines(hits: SimHit[], average: boolean): TypeLine[] {
  const lines = new Map<number | null, TypeLine>()
  for (const hit of hits) {
    const line = lines.get(hit.type) ?? { type: hit.type, count: 0, first: hit.at, last: hit.at, damage: 0 }
    line.count += 1
    line.last = hit.at
    line.damage += damageOf(hit, average)
    lines.set(hit.type, line)
  }
  return [...lines.values()]
}

/** The hits' frame span and time span. */
export function hitSpan(hits: SimHit[]): string {
  const first = hits[0]?.at ?? 0
  return spanText(first, hits.at(-1)?.at ?? first)
}
