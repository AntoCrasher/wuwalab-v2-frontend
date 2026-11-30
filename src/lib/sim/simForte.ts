import type { SimGauge, SimTimeline } from './simTypes'

/** A gauge's value at a frame: null when nothing tells it (no change and no starting value). */
export type GaugeValue = { name: string; value: number | null }

/** An `attribute` event's detail: `62 12000>0` (the attribute, the value before, the value after). */
const CHANGE = /^(\d+) (-?[\d.]+)>(-?[\d.]+)$/

type Change = { at: number; attribute: number; before: number; after: number }

const read = new WeakMap<SimTimeline, Map<number, Change[]>>()

/** A character's gauge changes in the run, read off its events once: every row of the table asks for them. */
function changesOf(timeline: SimTimeline, character: number): Change[] {
  const known = read.get(timeline) ?? new Map<number, Change[]>()
  read.set(timeline, known)
  const changes = known.get(character) ?? changesIn(timeline, character)
  known.set(character, changes)
  return changes
}

function changesIn(timeline: SimTimeline, character: number): Change[] {
  return timeline.events.flatMap((event) => {
    const match =
      event.kind === 'attribute' && event.character === character ? CHANGE.exec(event.detail) : null
    return match === null
      ? []
      : [{ at: event.at, attribute: Number(match[1]), before: Number(match[2]), after: Number(match[3]) }]
  })
}

/**
 * The character's forte gauges at `frame` (60 fps), read off the run's `attribute` events: the last change by then,
 * else the value its first change started from, else its starting value (a gauge the run never moves).
 */
export function forteAt(
  timeline: SimTimeline,
  character: number,
  gauges: SimGauge[],
  frame: number,
): GaugeValue[] {
  const changes = changesOf(timeline, character)
  return gauges.map(({ attribute, name, start }) => {
    const own = changes.filter((change) => change.attribute === attribute)
    const last = own.findLast((change) => change.at <= frame + 1e-6)
    return { name, value: last?.after ?? own[0]?.before ?? start ?? null }
  })
}
