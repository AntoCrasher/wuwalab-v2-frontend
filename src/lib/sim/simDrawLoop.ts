import type { Scene } from './simDrawBase'
import { laneX } from './simLayout'

const FONT = '700 9px "IBM Plex Mono", monospace'
const LABEL_BACK = 'rgba(19, 21, 26, 0.92)'
const LABEL_PAD = 4
const START = { label: 'LOOP START', color: '#3fbf6f' }
const END = { label: 'LOOP END', color: '#e0524a' }

/**
 * v1's loop lines: the two frames the loop's damage is cut at. Each label is on the ruler outside its line, inside where
 * the outside would leave the run.
 */
export function drawLoop({ ctx, timeline, view, marks }: Scene, rulerHeight: number, height: number) {
  const { loop } = marks
  if (loop === null) {
    return
  }
  ctx.save()
  ctx.font = FONT
  ctx.textBaseline = 'middle'
  const first = laneX(view, 0)
  const last = laneX(view, timeline.end)
  const line = (frame: number, { label, color }: typeof START, before: boolean) => {
    const x = Math.round(laneX(view, frame))
    ctx.fillStyle = color
    ctx.fillRect(x, 0, 1.5, height)
    const width = ctx.measureText(label).width + 2 * LABEL_PAD
    const left = before ? x - width >= first : x + width > last
    const at = left ? x - width : x + 1.5
    ctx.fillStyle = LABEL_BACK
    ctx.fillRect(at, 2, width, rulerHeight - 4)
    ctx.fillStyle = color
    ctx.fillText(label, at + LABEL_PAD, rulerHeight / 2)
  }
  line(loop.from, START, true)
  line(loop.to, END, false)
  ctx.restore()
}
