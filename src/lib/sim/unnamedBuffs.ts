import type { BuffNames } from '../buffTypes'
import { buffIdOf } from './simBuffNames'
import type { SimHit, SimSpanRow, SimTimeline } from './simTypes'

/** Where the page shows buffs, in the list's order. */
export const BUFF_PLACES = ['Status', 'Hit breakdown', 'Enemy', 'Team', 'Character'] as const

export type BuffPlace = (typeof BUFF_PLACES)[number]

/** A buff the run shows that the buff catalog has no name for: where it shows, and whose it is. */
export type UnnamedBuff = { id: number; places: BuffPlace[]; characters: number[] }

/** The buff ids a hit's breakdown names: its blocks' rows, a status hit's trigger, a `buff:<id>` sub-row. */
function hitBuffs(hit: SimHit): number[] {
  const breakdown = hit.breakdown
  const parts = breakdown
    ? [
        breakdown.stat,
        breakdown.crit?.rate,
        breakdown.crit?.damage,
        breakdown.bonus,
        breakdown.amplify,
        breakdown.res,
        breakdown.def,
        breakdown.vulnerability,
        breakdown.special,
      ]
    : []
  const rows = parts.flatMap((part) => part?.rows ?? []).map(([source]) => source)
  const sub = /^buff:(\d+)$/.exec(hit.sub ?? '')?.[1]
  return [...rows, breakdown?.status?.trigger, sub === undefined ? null : Number(sub)].filter(
    (one): one is number => typeof one === 'number',
  )
}

/** Every buff the run's page can show (bars, the state card, statuses, hit breakdowns) that has no catalog name. */
export function unnamedBuffs(timeline: SimTimeline, names: BuffNames): UnnamedBuff[] {
  const found = new Map<number, { places: Set<BuffPlace>; characters: Set<number> }>()
  const add = (id: number | null | undefined, place: BuffPlace, character?: number | null) => {
    if (typeof id !== 'number' || !Number.isFinite(id) || names[id] !== undefined) {
      return
    }
    const one = found.get(id) ?? { places: new Set<BuffPlace>(), characters: new Set<number>() }
    one.places.add(place)
    if (typeof character === 'number') {
      one.characters.add(character)
    }
    found.set(id, one)
  }
  const rows = (list: SimSpanRow[], place: BuffPlace) =>
    list.forEach((row) => add(Number(buffIdOf(row)), place, row.character))
  for (const event of timeline.statuses?.events ?? []) {
    add(event.buff, 'Status', event.by)
    add(event.via?.kind === 'buff' ? event.via.id : null, 'Status', event.by)
    add(event.via?.from?.id, 'Status', event.by)
  }
  for (const hit of timeline.hits) {
    hitBuffs(hit).forEach((id) => add(id, 'Hit breakdown', hit.owner))
  }
  rows(timeline.enemyBuffs, 'Enemy')
  rows(timeline.teamBuffs ?? [], 'Team')
  rows(timeline.buffs, 'Character')
  const first = (one: UnnamedBuff) => Math.min(...one.places.map((place) => BUFF_PLACES.indexOf(place)))
  return [...found]
    .map(([id, one]) => ({
      id,
      places: BUFF_PLACES.filter((place) => one.places.has(place)),
      characters: [...one.characters],
    }))
    .sort((a, b) => first(a) - first(b) || a.id - b.id)
}
