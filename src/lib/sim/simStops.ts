import { alpha, type Scene } from './simDrawBase'
import { laneX, type Lane, type View } from './simLayout'
import type { SimSpanRow, SimTimeline } from './simTypes'

/**
 * The two stops a skill can make, each a band on the ruler's top edge: the time stop (a time stop request: buffs,
 * cooldowns and stamina paused) and below it the motion stop (an absolute time stop: everyone else frozen). Each also
 * veils every row below, as v1 does (the frozen bars themselves are hatched with the hitstops).
 */
const BAND = 3
const BANDS = [
  {
    key: 'time-stop',
    label: 'Time stop',
    of: (timeline: SimTimeline) => timeline.stops,
    veil: 'rgba(122, 170, 255, 0.09)',
  },
  {
    key: 'motion-stop',
    label: 'Motion stop',
    of: (timeline: SimTimeline) => timeline.motionStops,
    veil: 'rgba(230, 160, 90, 0.07)',
  },
] as const
const MOTION_COLOR = '#e0a05a'

export function drawStops(
  { ctx, timeline, view, p }: Scene,
  ruler: Lane | undefined,
  rowsTop: number,
  height: number,
) {
  BANDS.forEach((band, index) => {
    for (const [start, end] of band.of(timeline)) {
      const x = laneX(view, start)
      const w = Math.max(1, (end - start) * view.zoom)
      ctx.fillStyle = band.veil
      ctx.fillRect(x, rowsTop, w, height - rowsTop)
      if (ruler !== undefined) {
        ctx.fillStyle = index === 0 ? alpha(p.cyan, 0.55) : alpha(MOTION_COLOR, 0.7)
        ctx.fillRect(x, ruler.y + index * BAND, w, BAND)
      }
    }
  })
}

/** The stop band under the pointer on the ruler, as a span row the hover card reads (null off the bands). */
export function pickStop(timeline: SimTimeline, ruler: Lane, view: View, frame: number, y: number) {
  const index = Math.floor((y - ruler.y) / BAND)
  const band = BANDS[index]
  if (band === undefined) {
    return null
  }
  const near = 2 / view.zoom
  const span = band.of(timeline).find(([start, end]) => frame >= start - near && frame <= end + near)
  if (span === undefined) {
    return null
  }
  const row: SimSpanRow = { key: band.key, label: band.label, character: 0, channel: null, spans: [span] }
  return { kind: 'span' as const, row, span, frame }
}
