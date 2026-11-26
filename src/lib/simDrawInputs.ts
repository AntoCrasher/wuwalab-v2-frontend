import { alpha, type Scene } from './simDrawBase'
import { laneX, type Lane, type View } from './simLayout'
import type { SimInput, SimTimeline } from './simTypes'

/** What the input lane shows: each row's key event, and each swap press into the lane's character. */
export type InputMark =
  SimInput | { key: 'Swap'; state: 'swap'; row: number; character: number; down: number; at: number }

const SHORT: Record<string, string> = {
  Attack: 'ATK',
  Skill: 'SKL',
  Liberation: 'LIB',
  Echo: 'ECHO',
  Jump: 'JUMP',
  Dodge: 'DODGE',
  Swap: 'SWAP',
}
const LABEL_FONT = '9px "IBM Plex Mono", monospace'
/** under this, the key went down on the frame its event gave: no wait to draw */
const SAME = 0.5
const NEAR_PX = 5

/**
 * The lane's marks: the rows its character played (a gate-only one, a swap-in attack, shows as its swap press), and the
 * swaps into it, each at the swap press.
 */
export function inputMarks(timeline: SimTimeline, character: number): InputMark[] {
  const swaps = timeline.swaps.filter((swap) => swap.to === character)
  const swapRows = new Set(swaps.map((swap) => swap.row))
  const rows = (timeline.inputs ?? []).filter(
    (input) => input.character === character && !(input.state === 'gate' && swapRows.has(input.row)),
  )
  return [
    ...rows,
    ...swaps.map((swap) => ({
      key: 'Swap' as const,
      state: 'swap' as const,
      row: swap.row,
      character,
      down: swap.at,
      at: swap.at,
    })),
  ]
}

export function shortKey(mark: InputMark): string {
  return mark.key === null ? 'AUTO' : (SHORT[mark.key] ?? mark.key.toUpperCase())
}

/** What the key waited for until its event gave: a held key's hold (a bar), a press in the input cache (dashes). */
function drawWait({ ctx, view }: Scene, mark: InputMark, line: number, color: string) {
  const x0 = laneX(view, mark.down)
  const x1 = laneX(view, mark.at)
  if (mark.state === 'hold') {
    ctx.fillStyle = alpha(color, 0.45)
    ctx.fillRect(x0, line - 1, x1 - x0, 3)
  } else if (mark.at - mark.down >= SAME) {
    ctx.strokeStyle = alpha(color, 0.55)
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(x0, line + 0.5)
    ctx.lineTo(x1, line + 0.5)
    ctx.stroke()
    ctx.setLineDash([])
  }
}

/** The key going down (a thin tick) and the moment its event gave the ability (a block). */
function drawPoints({ ctx, view, p }: Scene, mark: InputMark, line: number, color: string) {
  ctx.fillStyle = alpha(color, 0.7)
  ctx.fillRect(Math.round(laneX(view, mark.down)), line - 4, 1, 9)
  ctx.fillStyle = mark.key === null ? p.dim : mark.state === 'swap' ? p.pink : color
  ctx.fillRect(Math.round(laneX(view, mark.at)) - 2, line - 4, 4, 9)
}

/** The key's name over the block, on a plate of the lane's background so no line runs through it. */
function drawLabel({ ctx, view, p }: Scene, mark: InputMark, top: number) {
  const text = shortKey(mark)
  const x = Math.round(laneX(view, mark.at)) - 2
  ctx.font = LABEL_FONT
  const width = ctx.measureText(text).width
  ctx.fillStyle = p.bg
  ctx.fillRect(x - 1, top, width + 2, 10)
  ctx.fillStyle = mark.state === 'swap' ? p.pink : p.muted
  ctx.fillText(text, x, top + 8)
}

/**
 * The lane in two lines: the key names on top, and under them each wait (bars, dashes), then the key-down ticks and
 * the blocks where an event gave, each pass over the last so the marks stay readable where waits overlap.
 */
export function drawInputs(scene: Scene, lane: Lane) {
  if (lane.character === undefined) {
    return
  }
  const color = lane.color ?? scene.p.character
  const marks = inputMarks(scene.timeline, lane.character)
  const line = lane.y + lane.h - 9
  marks.forEach((mark) => drawWait(scene, mark, line, color))
  marks.forEach((mark) => drawPoints(scene, mark, line, color))
  marks.forEach((mark) => drawLabel(scene, mark, lane.y + 2))
}

/** The mark under the cursor: within its wait (key down to the event), or a few pixels from it. */
export function pickInput(timeline: SimTimeline, lane: Lane, view: View, frame: number): InputMark | null {
  if (lane.character === undefined) {
    return null
  }
  const near = NEAR_PX / view.zoom
  const marks = inputMarks(timeline, lane.character)
  return marks.find((mark) => frame >= mark.down - near && frame <= mark.at + near) ?? null
}
