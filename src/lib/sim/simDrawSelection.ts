import type { Scene } from './simDrawBase'
import { laneX } from './simLayout'

const COLOR = '#c9b178'
const VEIL = 'rgba(201, 177, 120, 0.07)'

/** v1's selection window: the selected rows' frames, a band between two dashed lines under the ruler. */
export function drawSelection({ ctx, view, marks }: Scene, top: number, height: number) {
  const { selection } = marks
  if (selection === null) {
    return
  }
  const from = Math.round(laneX(view, selection.from)) + 0.5
  const to = Math.round(laneX(view, selection.to)) + 0.5
  ctx.save()
  ctx.fillStyle = VEIL
  ctx.fillRect(from, top, to - from, height - top)
  ctx.strokeStyle = COLOR
  ctx.lineWidth = 1
  ctx.setLineDash([4, 3])
  for (const x of [from, to]) {
    ctx.beginPath()
    ctx.moveTo(x, top)
    ctx.lineTo(x, height)
    ctx.stroke()
  }
  ctx.restore()
}
