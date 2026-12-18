import { findTerm, type TermList } from '@/lib/terms'
import { statusTint } from './statusColors'

/**
 * A negative status on the enemy as the run reports it (the backend's `statuses`): every change to its stacks, and
 * the stretch it was up. A status is known by its damage sub-type id (1001 Aero Erosion ... 1007 Glacio Bite).
 * A loss of stacks is `consume` when a kit's effect took them as the game's consume (other kits react to it), and
 * `remove` for any other taking (a conversion, a rule); `expire` and `cap` are the timer and the stack limit.
 */
export type StatusKind = 'apply' | 'consume' | 'remove' | 'tick' | 'detonate' | 'expire' | 'cap'

export type StatusEvent = {
  /** where the server made the change (a tick: where the client sees its damage) */
  frame: number
  /** apply: where the client sent the order (its hit; the damage answer's arrival); null: the server applied it itself */
  ordered?: number | null
  /** where the client's own copy of the enemy has it: the server's notify arriving */
  seen?: number
  status: number
  kind: StatusKind
  /** an application at the stack limit: it happened (the status takes its level), no stack came of it */
  wasted?: boolean
  /** stacks it added (apply) or took (the others); 0 for a tick that takes none */
  count: number
  /** apply: the stacks the application asked for (99 raises it to the limit); the count is what the limit let in */
  asked?: number
  before: number
  after: number
  limit: number
  /** apply / consume: the character whose effect did it */
  by: number | null
  /** apply / consume: the buff that ordered it or took the stacks */
  buff: number | null
  /** apply: on the hit, after the damage answer (a round trip later), or by the server */
  route: 'hit' | 'answer' | 'server' | null
  /** apply: frames from the hit to the stack being on the server */
  waited?: number | null
  row: number | null
  /** apply: what ordered it: a buff's effect, a passive (with the skill whose hit fired it) or a bullet; null: not known */
  via?: {
    kind: 'buff' | 'passive' | 'bullet'
    id: number
    skill?: number
    /** a bullet a buff's effect or a passive spawned: that buff or passive */
    from?: { kind: 'buff' | 'passive'; id: number }
  } | null
  /** tick / detonate: its damage's place in the run's hits */
  hit: number | null
}

export type StatusSpan = {
  status: number
  start: number
  end: number
  /** the highest level of any character that applied it: what its damage is worked out at */
  level: number
  /** [frame, stacks, limit] at every change, on the server's clock */
  points: [number, number, number][]
  /** the same on the client's clock: each change when the client has it */
  seenPoints?: [number, number, number][]
  ticks: number[]
  /** the stretches a time stop held its timer */
  paused: [number, number][]
}

/** `terms`: each status's name and color (the color admin's Subtype list), put on by `withStatusTerms`. */
export type SimStatuses = {
  events: StatusEvent[]
  spans: StatusSpan[]
  terms?: Record<number, { name: string; color: string }>
}

/**
 * Where the timeline and the table put an event, on the client's clock as everything else there is. An application
 * has three moments (CharacterBuffComponent.AddBuffOrder): the client orders it (on the hit, the game's and the
 * tracker's "+1"), the server has it half a round trip later, and the client's own copy of the enemy gains it when
 * the notify comes back. The mark sits on the order; a stack loss sits where the client learns of it.
 */
export function seenAt(event: StatusEvent): number {
  if (event.kind === 'apply') {
    const onHit = event.route === 'hit' ? event.frame - (event.waited ?? 0) : event.frame
    return event.ordered ?? event.seen ?? onHit
  }
  return event.seen ?? event.frame
}

export const NO_STATUSES: SimStatuses = { events: [], spans: [] }
const UNKNOWN_COLOR = '#8c8f99'

/** The run with each status named and colored as the site's terms have it: the canvas and the cards read them here. */
export function withStatusTerms<T extends { statuses?: SimStatuses }>(timeline: T, lists: TermList[]): T {
  const statuses = timeline.statuses
  if (statuses === undefined) {
    return timeline
  }
  const ids = new Set([
    ...statuses.events.map((one) => one.status),
    ...statuses.spans.map((one) => one.status),
  ])
  const terms = Object.fromEntries(
    [...ids].map((id) => {
      const term = findTerm(lists, 'damage_subtype', id)
      return [id, { name: term?.name ?? `Status ${id}`, color: statusTint(id, term?.color) }]
    }),
  )
  return { ...timeline, statuses: { ...statuses, terms } }
}

export function statusName(statuses: SimStatuses, id: number): string {
  return statuses.terms?.[id]?.name ?? `Status ${id}`
}

export function statusColor(statuses: SimStatuses, id: number): string {
  return statuses.terms?.[id]?.color ?? UNKNOWN_COLOR
}

/** A status as the Enemy tab lists it at a frame. */
export type StatusAt = {
  status: number
  stacks: number
  limit: number
  level: number
  /** frames to its next tick; null: it has none ahead */
  next: number | null
  paused: boolean
}

/** The statuses up at the frame, each with its stacks and limit then, in the order they came up. */
export function statusesAt(statuses: SimStatuses, frame: number): StatusAt[] {
  return statuses.spans
    .filter((span) => frame >= span.start && frame < span.end)
    .flatMap((span): StatusAt[] => {
      // the count the player sees at the frame: the client's copy, when the run tells it
      const point = (span.seenPoints ?? span.points).findLast(([at]) => at <= frame)
      if (point === undefined || point[1] <= 0) {
        return []
      }
      const tick = span.ticks.find((at) => at > frame)
      return [
        {
          status: span.status,
          stacks: point[1],
          limit: point[2],
          level: span.level,
          next: tick === undefined ? null : tick - frame,
          paused: span.paused.some(([start, end]) => frame >= start && frame < end),
        },
      ]
    })
}
