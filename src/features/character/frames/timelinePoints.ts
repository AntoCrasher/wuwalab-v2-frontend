import type { JccSpan } from '@/lib/frameHits'
import type { AbilityFrames } from '@/lib/frameTypes'

/** What the pointer is on: a hit (its index) or another mark (its kind), at a frame. */
export type TlHover = { frame: number; hitIndex: number | null; kind: string } | null

/** The track's length: the end, or the last thing on it. */
export function totalOf(ability: AbilityFrames): number {
  const summary = ability.summary
  const last = Math.max(
    0,
    ...(ability.hits ?? []).map((hit) => hit.at),
    ...(summary?.chains ?? []).map(([, close]) => close),
  )
  return Math.max(summary?.end ?? 0, last, 1)
}

/** Everything the pointer snaps to: hits, chain edges, EndSkill, the stops' and hitlag's edges. */
export function pointsOf(ability: AbilityFrames): NonNullable<TlHover>[] {
  const summary = ability.summary
  const points: NonNullable<TlHover>[] = (ability.hits ?? []).map((hit, index) => ({
    frame: hit.at,
    hitIndex: index,
    kind: 'hit',
  }))
  const add = (frame: number | null | undefined, kind: string) => {
    if (frame !== null && frame !== undefined) {
      points.push({ frame, hitIndex: null, kind })
    }
  }
  const edges = (spans: [number, number][] | undefined, open: string, close: string) =>
    (spans ?? []).forEach(([start, end]) => {
      add(start, open)
      add(end, close)
    })
  edges(summary?.chains, 'Chain open', 'Chain close')
  edges(summary?.timeStops, 'TS', 'TS end')
  edges(summary?.motionStops, 'MS', 'MS end')
  edges(summary?.hitlagSpans, 'Hitlag', 'Hitlag end')
  add(summary?.endSkill, 'EndSkill')
  return points
}

/** The JCC windows' edges, an off one named so. */
export function jccPoints(windows: JccSpan[]): NonNullable<TlHover>[] {
  return windows.flatMap(({ start, end, on }) => {
    const kind = on ? 'JCC' : 'JCC (off)'
    return [
      { frame: start, hitIndex: null, kind },
      { frame: end, hitIndex: null, kind: `${kind} end` },
    ]
  })
}

/** The point within 10 px of the pointer, the nearest one. */
export function nearest(points: NonNullable<TlHover>[], x: number, width: number, total: number): TlHover {
  let best: TlHover = null
  let distance = Infinity
  for (const point of points) {
    const d = Math.abs((point.frame / total) * width - x)
    if (d < distance) {
      distance = d
      best = point
    }
  }
  return distance <= 10 ? best : null
}

/** Hit labels where there is room: none near the corners, none closer than 6% to the last. */
export function labelled(frames: number[], total: number): boolean[] {
  let last = 0
  return frames.map((frame) => {
    const at = (frame / total) * 100
    if (at < 6 || at > 94 || at - last < 6) {
      return false
    }
    last = at
    return true
  })
}
