import type { Scene } from './simDrawBase'
import { laneX } from './simLayout'
import type { SimTimeline } from './simTypes'

/** the round's length on the game clock: 2:00 at 60 fps */
const ROUND_FRAMES = 7200
const END_COLOR = '#f87171'
const OVERTIME_VEIL = 'rgba(248, 113, 113, 0.08)'

/**
 * The real frame the game clock reaches 2:00 on (the clock stands still across each time stop), or null when the run
 * ends before it. The overtime is the stretch from there to the run's end.
 */
export function roundEndFrame(timeline: SimTimeline): number | null {
  if (timeline.result.complete !== true) {
    return null
  }
  let stopped = 0
  for (const [start, end] of timeline.stops.toSorted((a, b) => a[0] - b[0])) {
    // the clock has run `start - stopped` game frames when this stop begins
    if (start - stopped >= ROUND_FRAMES) {
      break
    }
    stopped += end - start
  }
  return Math.min(ROUND_FRAMES + stopped, timeline.end)
}

/** The round's end on the rows: a line where the 2:00 are up, the overtime veiled from there to the run's end. */
export function drawRoundEnd({ ctx, timeline, view }: Scene, top: number, height: number) {
  const at = roundEndFrame(timeline)
  if (at === null) {
    return
  }
  const x = laneX(view, at)
  if (timeline.end > at) {
    ctx.fillStyle = OVERTIME_VEIL
    ctx.fillRect(x, top, (timeline.end - at) * view.zoom, height - top)
    ctx.fillStyle = END_COLOR
    ctx.globalAlpha = 0.5
    ctx.fillRect(laneX(view, timeline.end), top, 1, height - top)
    ctx.globalAlpha = 1
  }
  ctx.fillStyle = END_COLOR
  ctx.fillRect(x, 0, 2, height)
}
