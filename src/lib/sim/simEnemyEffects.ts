import { buffIdOf } from './simBuffNames'
import { NO_STATUSES, type SimStatuses, type StatusEvent } from './simStatuses'
import type { SimSpanRow, SimTimeline } from './simTypes'

/**
 * Enemy effects: a kit's mark on the enemy with stacks of its own (Heliacal Ember, the Trails), which the buff catalog
 * files as `enemy_effect` with a color. Not a negative status: the Enemy tab lists them in their own section and the
 * MISC row marks their stack changes beside the statuses', each in its own color.
 */
export function isEnemyEffect(row: SimSpanRow): boolean {
  return row.effectColor !== undefined
}

/** The effect's stack changes as MISC marks: an event per change, known by its buff id. */
function eventsOf(row: SimSpanRow): StatusEvent[] {
  const status = Number(buffIdOf(row))
  return (row.changes ?? []).map((change) => ({
    frame: change.at,
    seen: change.at,
    status,
    kind: change.kind,
    count: change.count,
    before: change.before,
    after: change.after,
    limit: change.limit,
    by: change.by ?? null,
    buff: null,
    route: null,
    row: null,
    hit: null,
  }))
}

const merged = new WeakMap<SimTimeline, SimStatuses>()

/**
 * What the MISC row marks: the negative statuses' events and the enemy effects' stack changes, each named and colored
 * (a status by its term, an effect by the buff catalog). Kept per timeline: the canvas asks on every draw.
 */
export function miscStatuses(timeline: SimTimeline): SimStatuses {
  const kept = merged.get(timeline)
  if (kept !== undefined) {
    return kept
  }
  const statuses = timeline.statuses ?? NO_STATUSES
  const effects = timeline.enemyBuffs.filter(isEnemyEffect)
  const terms = { ...statuses.terms }
  for (const row of effects) {
    terms[Number(buffIdOf(row))] = { name: row.label, color: row.effectColor ?? '' }
  }
  const all = {
    ...statuses,
    events: [...statuses.events, ...effects.flatMap(eventsOf)].toSorted((a, b) => a.frame - b.frame),
    terms,
  }
  merged.set(timeline, all)
  return all
}
