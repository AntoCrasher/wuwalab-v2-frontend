import type { Scene } from './simDrawBase'
import { laneX, type Lane } from './simLayout'

const FOCUS_COLOR = '#5eead4'
const LINE = 2

/**
 * The Tune Break key's focus (the game's 5 s task on the on-field character): a thin line along the top of the
 * character's row while the key is armed, a notch at each hit that restarted its 5 s, and a bar where it ended.
 */
export function drawFocus({ ctx, timeline, view }: Scene, lanes: Lane[]) {
  for (const focus of timeline.focus ?? []) {
    const lane = lanes.find((one) => one.kind === 'casts' && one.character === focus.character)
    if (lane === undefined) {
      continue
    }
    const x = laneX(view, focus.start)
    const w = Math.max(1, (focus.end - focus.start) * view.zoom)
    ctx.fillStyle = FOCUS_COLOR
    ctx.globalAlpha = 0.85
    ctx.fillRect(x, lane.y, w, LINE)
    for (const at of focus.refreshed) {
      ctx.fillRect(laneX(view, at), lane.y, 1, LINE + 2)
    }
    ctx.fillRect(x + w - 1, lane.y, 1, LINE + 4)
    ctx.globalAlpha = 1
  }
}
