import { frameAt, type Lane, type View } from './simLayout'
import type { SimCast, SimHit, SimScale, SimSpanRow, SimTimeline } from './simTypes'

export type Picked =
  | { kind: 'cast'; cast: SimCast }
  | { kind: 'hit'; hit: SimHit }
  | { kind: 'scale'; scale: SimScale }
  | { kind: 'span'; row: SimSpanRow; span: [number, number] }

const NEAR_PX = 4

function laneAt(lanes: Lane[], y: number): Lane | undefined {
  return lanes.find((lane) => y >= lane.y && y < lane.y + lane.h)
}

export function pick(timeline: SimTimeline, lanes: Lane[], view: View, x: number, y: number): Picked | null {
  const lane = laneAt(lanes, y)
  if (lane === undefined || x < view.labelWidth) {
    return null
  }
  const frame = frameAt(view, x)
  const near = NEAR_PX / view.zoom
  if (lane.kind === 'casts') {
    if (lane.empty === true) {
      return null
    }
    const hit = timeline.hits.find((one) => Math.abs(one.at - frame) <= near)
    if (hit !== undefined && Math.abs(y - (lane.y + lane.h / 2)) <= NEAR_PX) {
      return { kind: 'hit', hit }
    }
    const cast = timeline.casts.find(
      (one) => frame >= one.start && frame < Math.max(one.end, one.start + near),
    )
    return cast === undefined ? null : { kind: 'cast', cast }
  }
  if (lane.kind === 'scale') {
    const scale = timeline.scale.find((one) => frame >= one.start && frame < one.end)
    return scale === undefined ? null : { kind: 'scale', scale }
  }
  const row = lane.row
  const span = row?.spans.find(([start, end]) => frame >= start - near && frame <= end + near)
  return row === undefined || span === undefined ? null : { kind: 'span', row, span }
}
