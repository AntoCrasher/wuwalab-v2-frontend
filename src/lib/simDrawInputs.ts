import { alpha, type Scene } from './simDrawBase'
import { laneX, type Lane, type View } from './simLayout'
import type { SimInput, SimTimeline } from './simTypes'

/** What the input lane shows: each row's key press, and each swap press into the lane's character. */
export type InputMark =
  | SimInput
  | { key: 'Swap'; state: 'swap'; row: number; character: number; down: number; up: null; at: number }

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
/** under this (60 fps frames), the key went down on the step its event gave: nothing early to draw */
const SAME = 0.01
const NEAR_PX = 5
const BAR_H = 8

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
      up: null,
      at: swap.at,
    })),
  ]
}

/** 60 fps frames as the engine has them: whole, or a half frame at 120 fps */
function frameText(frames: number): string {
  const rounded = Math.round(frames * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

/** How long before its ability came out the key went down (60 fps frames): the buffer, or a hold charging. */
export function earlyBy(mark: InputMark): number {
  return Math.max(0, mark.at - mark.down)
}

/** The key's name, and what the lane's bar says of it: held for a heavy, or pressed early. */
export function markLabel(mark: InputMark): string {
  const key = mark.key === null ? 'AUTO' : (SHORT[mark.key] ?? mark.key.toUpperCase())
  const early = earlyBy(mark)
  if (mark.state === 'hold') {
    return `${key} HOLD ${frameText(early)}f`
  }
  return early >= SAME && mark.state !== 'swap' ? `${key} +${frameText(early)}f` : key
}

/**
 * The key held down, key-down to key-up: hollow while it waits (a press in the input buffer, a hold charging), solid
 * once its ability came out. A mark with no key-up known (a swap press, a row no key event starts) is only a tick.
 */
function drawHeld({ ctx, view, p }: Scene, mark: InputMark, top: number, color: string) {
  const x0 = Math.round(laneX(view, mark.down))
  const xAt = Math.round(laneX(view, mark.at))
  const tone = mark.state === 'swap' ? p.pink : mark.key === null ? p.dim : color
  if (mark.up === null) {
    ctx.fillStyle = tone
    ctx.fillRect(xAt - 1, top - 2, 3, BAR_H + 4)
    return
  }
  const x1 = Math.max(xAt + 2, Math.round(laneX(view, mark.up)))
  if (xAt - x0 >= 1) {
    ctx.fillStyle = alpha(tone, 0.14)
    ctx.fillRect(x0, top, xAt - x0, BAR_H)
    ctx.strokeStyle = alpha(tone, 0.9)
    ctx.lineWidth = 1
    ctx.strokeRect(x0 + 0.5, top + 0.5, xAt - x0 - 1, BAR_H - 1)
  }
  ctx.fillStyle = tone
  ctx.fillRect(xAt, top, x1 - xAt, BAR_H)
  // where the ability came out
  ctx.fillStyle = p.text
  ctx.fillRect(xAt, top - 2, 1, BAR_H + 4)
}

/** The mark's label over its bar, on a plate of the lane's background so no bar runs through it. */
function drawLabel({ ctx, view, p }: Scene, mark: InputMark, top: number) {
  const text = markLabel(mark)
  const x = Math.round(laneX(view, Math.min(mark.down, mark.at)))
  ctx.font = LABEL_FONT
  const width = ctx.measureText(text).width
  ctx.fillStyle = p.bg
  ctx.fillRect(x - 1, top, width + 3, 10)
  ctx.fillStyle = mark.state === 'swap' ? p.pink : p.muted
  ctx.fillText(text, x, top + 8)
}

/** The lane in two lines: the labels on top, the held keys under them, each pass over the last. */
export function drawInputs(scene: Scene, lane: Lane) {
  if (lane.character === undefined) {
    return
  }
  const color = lane.color ?? scene.p.character
  const marks = inputMarks(scene.timeline, lane.character)
  const top = lane.y + lane.h - BAR_H - 5
  marks.forEach((mark) => drawHeld(scene, mark, top, color))
  marks.forEach((mark) => drawLabel(scene, mark, lane.y + 2))
}

/** The mark under the cursor: while its key is down, or a few pixels from it. */
export function pickInput(timeline: SimTimeline, lane: Lane, view: View, frame: number): InputMark | null {
  if (lane.character === undefined) {
    return null
  }
  const near = NEAR_PX / view.zoom
  const marks = inputMarks(timeline, lane.character)
  return (
    marks.find(
      (mark) => frame >= mark.down - near && frame <= Math.max(mark.at, mark.up ?? mark.at) + near,
    ) ?? null
  )
}
