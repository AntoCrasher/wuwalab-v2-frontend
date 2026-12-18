import { gameFrame, SIXTY } from './simTypes'
import type { SimDamageTypes, SimHit, SimResult, SimRow, SimTimeline } from './simTypes'

/** Where the two loop markers stand: the rows above each. `start` before `end`: the rows between them are the loop. */
export type Loop = { start: number; end: number }

/** Both markers above the first row, as v1 starts a rotation: no loop. */
export const NO_LOOP: Loop = { start: 0, end: 0 }

export const loopText = ({ start, end }: Loop) => `${start},${end}`

/** The markers from the editor's `lp` text, never past the last row. */
export function loopOf(text: string | null, rows: number): Loop {
  const [start = 0, end = 0] = (text ?? '').split(',').map((part) => Number(part))
  return { start: Math.min(start, rows), end: Math.min(end, rows) }
}

/** The markers among the rows the run plays: a row with no skill yet is not one. */
export function playedLoop(rows: SimRow[], loop: Loop): Loop {
  const above = (marker: number) => rows.slice(0, marker).filter((row) => row.ability !== null).length
  return { start: above(loop.start), end: above(loop.end) }
}

/** Where a played row starts: its first cast, or with none (a tap into a cast still playing, Swap In) its input. */
export function startOfRow(timeline: SimTimeline | null, row: number): number | undefined {
  return (
    timeline?.casts.find((cast) => cast.row === row)?.start ??
    timeline?.inputs?.find((input) => input.row === row && input.tap === true)?.down
  )
}

/** A stretch of the run, on real frames: hits from `from` up to `to` count; `open`: to the run's end, later hits included. */
export type RunWindow = { from: number; to: number; open: boolean }

/** The first start at or after the row, undefined past the last row that has one. */
function startFrom(timeline: SimTimeline, row: number): number | undefined {
  const last = Math.max(
    -1,
    ...timeline.casts.map((cast) => cast.row),
    ...(timeline.inputs ?? []).map((one) => one.row),
  )
  for (let at = row; at <= last; at++) {
    const start = startOfRow(timeline, at)
    if (start !== undefined) {
      return start
    }
  }
  return undefined
}

/** v1's stretch of rows: from its first row's cast to the cast of the row after its last; null: nothing between. */
export function runWindow(timeline: SimTimeline, rows: Loop): RunWindow | null {
  if (rows.start >= rows.end) {
    return null
  }
  const from = startFrom(timeline, rows.start)
  const end = startFrom(timeline, rows.end)
  const to = end ?? timeline.result.realFrames
  return from === undefined || to <= from ? null : { from, to, open: end === undefined }
}

const inWindow = ({ from, to, open }: RunWindow, at: number) => at >= from && (open || at < to)

/** The timeline with only the status events of the window (its hits are kept: an event names its hit by number). */
export function statusesIn(timeline: SimTimeline, window: RunWindow): SimTimeline {
  if (timeline.statuses === undefined) {
    return timeline
  }
  const events = timeline.statuses.events.filter((event) => inWindow(window, event.frame))
  return { ...timeline, statuses: { ...timeline.statuses, events } }
}

/** The hits that landed in the window, whoever cast them. */
export const hitsIn = (timeline: SimTimeline, window: RunWindow): SimHit[] =>
  timeline.hits.filter((hit) => inWindow(window, hit.at))

/** Each character's game frames on field in the window, as the backend's `ResultMembers::field` counts them. */
function fieldIn(timeline: SimTimeline, { from, to }: RunWindow): Map<number, number> {
  const field = new Map<number, number>()
  const add = (who: number, start: number, end: number) => {
    const a = Math.max(start, from)
    const b = Math.min(end, to)
    if (b > a) {
      field.set(who, (field.get(who) ?? 0) + gameFrame(b, timeline.stops) - gameFrame(a, timeline.stops))
    }
  }
  let who = timeline.casts.toSorted((a, b) => a.row - b.row)[0]?.character ?? 0
  let since = 0
  for (const swap of timeline.swaps) {
    add(who, since, swap.at)
    who = swap.to
    since = swap.at
  }
  add(who, since, to)
  return field
}

/** Damage by type, the hits' crit-rate averages and the same hits all critting. */
class Tally {
  readonly types = new Map<number, { damage: number; crit: number }>()
  damage = 0
  crit = 0

  add(hit: SimHit) {
    const type = hit.type ?? -1
    const damage = hit.dmg?.average ?? 0
    const crit = hit.dmg?.crit ?? 0
    const sum = this.types.get(type) ?? { damage: 0, crit: 0 }
    this.types.set(type, { damage: sum.damage + damage, crit: sum.crit + crit })
    this.damage += damage
    this.crit += crit
  }

  list(): SimDamageTypes {
    return [...this.types].map(([type, sum]) => ({ type, ...sum })).sort((a, b) => b.damage - a.damage)
  }
}

/** Who the hit is put down to: its owner, or Misc for a status's or a tune's. */
const ownerOf = (hit: SimHit): number | 'misc' =>
  (hit.credit ?? 'own') === 'own' ? (hit.owner ?? hit.character) : 'misc'

/**
 * The window's figures in the run result's shape, its DPS over the window's game time (time stops left out). The backend
 * stores a saved rotation's loop the same way (`LoopResult`): the two are kept alike.
 */
export function windowResult(timeline: SimTimeline, window: RunWindow): SimResult | null {
  const frames = gameFrame(window.to, timeline.stops) - gameFrame(window.from, timeline.stops)
  if (frames <= 0) {
    return null
  }
  const all = new Tally()
  const owners = new Map<number | 'misc', Tally>()
  const field = fieldIn(timeline, window)
  let noCrit = 0
  for (const hit of hitsIn(timeline, window)) {
    if (hit.dmg?.kind === 'hurt') {
      const tally = owners.get(ownerOf(hit)) ?? new Tally()
      tally.add(hit)
      owners.set(ownerOf(hit), tally)
      all.add(hit)
      noCrit += hit.dmg.plain ?? 0
    }
  }
  const part = (tally: Tally | undefined) => ({
    damage: tally?.damage ?? 0,
    crit: tally?.crit ?? 0,
    share: all.damage > 0 ? (tally?.damage ?? 0) / all.damage : 0,
    types: tally?.list() ?? [],
  })
  const members = new Set([...field.keys(), ...owners.keys()].filter((who) => who !== 'misc'))
  return {
    durationFrames: frames,
    realFrames: window.to - window.from,
    totalDamage: all.damage,
    noCrit,
    crit: all.crit,
    dps: all.damage / (frames / SIXTY),
    members: [...members].map((character) => ({
      character,
      ...part(owners.get(character)),
      fieldFrames: field.get(character) ?? 0,
    })),
    misc: owners.has('misc') ? part(owners.get('misc')) : null,
  }
}
