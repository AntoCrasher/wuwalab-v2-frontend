import type { BuffNames } from '@/lib/buffTypes'
import type { StatusEvent } from './simStatuses'
import type { SimHit, SimTimeline } from './simTypes'

/** One source's stacks of one status: what applied them (a buff by its name, else the ability cast) and how many. */
export type AppliedRow = { row: number | null; name: string; stacks: number }
/** One character's stacks of one status, with the rows they came from. */
export type AppliedBy = { character: number | null; stacks: number; rows: AppliedRow[] }
export type StatusApplied = { status: number; stacks: number; by: AppliedBy[] }

/** One status's damage of one kind: how often, from how many stacks on average, and its hits' damage. */
export type StatusDamage = {
  status: number
  kind: 'tick' | 'detonate'
  count: number
  stacks: number
  min: number
  average: number
  max: number
  total: number
}

/** The stacks an application asked for, landed or not (99: up to the limit); an older answer has only what landed. */
function applied(event: StatusEvent): number {
  return event.asked === undefined
    ? Math.max(0, event.after - event.before)
    : Math.min(event.asked, event.limit)
}

function rowName(timeline: SimTimeline, row: number | null): string {
  if (row === null) {
    return '—'
  }
  return timeline.casts.find((cast) => cast.row === row)?.name ?? `Row ${row + 1}`
}

/**
 * What applied the stacks: the buff whose effect added them, or the buff its bullet came from, by its catalog name
 * (an aura's period, Film Roll); unnamed: the cast of the skill whose hit fired it, else the row's cast.
 */
export function appliedName(timeline: SimTimeline, event: StatusEvent, names: BuffNames): string {
  const via = event.via ?? null
  const buff = via?.kind === 'buff' ? via.id : via?.from?.id
  const named = buff === undefined ? undefined : names[buff]?.name
  if (named !== undefined) {
    return named
  }
  const cast = via?.skill === undefined ? undefined : timeline.casts.find((one) => one.skill === via.skill)
  if (cast !== undefined || event.row !== null || buff === undefined) {
    return cast?.name ?? rowName(timeline, event.row)
  }
  return `Buff ${buff}`
}

function byCharacter(timeline: SimTimeline, events: StatusEvent[], names: BuffNames): AppliedBy[] {
  const out: AppliedBy[] = []
  for (const event of events) {
    const mine = out.find((one) => one.character === event.by) ?? { character: event.by, stacks: 0, rows: [] }
    if (!out.includes(mine)) {
      out.push(mine)
    }
    const name = appliedName(timeline, event, names)
    const row = mine.rows.find((one) => one.name === name) ?? { row: event.row, name, stacks: 0 }
    if (!mine.rows.includes(row)) {
      mine.rows.push(row)
    }
    row.stacks += applied(event)
    mine.stacks += applied(event)
  }
  return out
}

/** The stacks each character put on the enemy, by status then character then what applied them. */
export function statusApplied(timeline: SimTimeline, names: BuffNames): StatusApplied[] {
  const applies = (timeline.statuses?.events ?? []).filter((event) => event.kind === 'apply')
  const ids = [...new Set(applies.map((event) => event.status))]
  return ids.map((status) => {
    const by = byCharacter(
      timeline,
      applies.filter((event) => event.status === status),
      names,
    )
    return { status, stacks: by.reduce((sum, one) => sum + one.stacks, 0), by }
  })
}

/** Each status's damage by kind (its timer's ticks, its detonations), `amount` giving a hit's damage as the page shows it. */
export function statusDamage(timeline: SimTimeline, amount: (hit: SimHit) => number): StatusDamage[] {
  const groups = new Map<string, { status: number; kind: 'tick' | 'detonate'; hits: SimHit[] }>()
  for (const event of timeline.statuses?.events ?? []) {
    const hit = event.hit === null ? undefined : timeline.hits[event.hit]
    if ((event.kind !== 'tick' && event.kind !== 'detonate') || hit === undefined) {
      continue
    }
    const key = `${event.status}:${event.kind}`
    const group = groups.get(key) ?? { status: event.status, kind: event.kind, hits: [] }
    group.hits.push(hit)
    groups.set(key, group)
  }
  return [...groups.values()].map(({ status, kind, hits }) => {
    const amounts = hits.map(amount)
    const total = amounts.reduce((sum, value) => sum + value, 0)
    return {
      status,
      kind,
      count: hits.length,
      stacks: hits.reduce((sum, hit) => sum + (hit.stacks ?? 0), 0) / hits.length,
      min: Math.min(...amounts),
      average: total / hits.length,
      max: Math.max(...amounts),
      total,
    }
  })
}
