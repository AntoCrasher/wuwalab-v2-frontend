import type { Scene } from './simDrawBase'
import { laneX, type Lane } from './simLayout'

/** v1's full-Concerto orange */
const READY = '#f59e0b'
const READY_H = 2

/** The character's Outro ready: a line in the Concerto orange along the top of its lane over each stretch. */
export function drawOutroReady({ ctx, timeline, view }: Scene, lane: Lane) {
  const spans = timeline.outroReady?.find((one) => one.character === lane.character)?.spans ?? []
  ctx.fillStyle = READY
  for (const [start, end] of spans) {
    ctx.fillRect(laneX(view, start), lane.y + 1, Math.max(2, (end - start) * view.zoom), READY_H)
  }
}
