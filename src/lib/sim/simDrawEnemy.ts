import { alpha, type Scene } from './simDrawBase'
import { offTuneAt, offTuneSteps } from './simEnemy'
import { laneX, type Lane } from './simLayout'

export const OFF_TUNE_COLOR = '#5eead4'
const INSET = 4

/**
 * The enemy's lane: its Off-Tune gauge over the run as a filled step line, the lane's height its max. A full gauge
 * is drawn solid (the weakness state: a Tune Break is possible once the key is armed), a filling one faint.
 */
export function drawEnemy({ ctx, timeline, view }: Scene, lane: Lane) {
  const steps = offTuneSteps(timeline.enemyStats)
  const { max } = offTuneAt(timeline.enemyStats, 0)
  if (steps.length === 0 || max <= 0) {
    return
  }
  const bottom = lane.y + lane.h - INSET
  const room = lane.h - INSET * 2
  steps.forEach((step, index) => {
    if (step.value <= 0) {
      return
    }
    const x = laneX(view, step.at)
    const until = laneX(view, steps[index + 1]?.at ?? timeline.end)
    const share = Math.min(1, step.value / max)
    const h = Math.max(1, room * share)
    ctx.fillStyle = alpha(OFF_TUNE_COLOR, share >= 1 ? 0.75 : 0.28)
    ctx.fillRect(x, bottom - h, Math.max(1, until - x), h)
    ctx.fillStyle = OFF_TUNE_COLOR
    ctx.fillRect(x, bottom - h, Math.max(1, until - x), 1)
  })
}
