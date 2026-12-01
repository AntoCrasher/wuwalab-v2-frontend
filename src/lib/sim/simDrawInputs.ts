import { alpha, type Scene } from './simDrawBase'
import { inputMarks, isSwapKey, keyOf, type InputMark } from './simInputKeys'
import { laneX, type Lane, type View } from './simLayout'
import type { SimTimeline } from './simTypes'

const LABEL_FONT = '9px "IBM Plex Mono", monospace'
/** under this (60 fps frames), two times are the same engine step */
const SAME = 0.01
const NEAR_PX = 5
const BAR_H = 8

/** One key-down: the events it gave, in order (a press held into a heavy is one key-down, two events). */
type Stroke = { down: number; up: number | null; marks: [InputMark, ...InputMark[]] }

/** 60 fps frames as the engine has them: whole, or a half frame at 120 fps */
function frameText(frames: number): string {
  const rounded = Math.round(frames * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

/** How long before its ability came out the key went down (60 fps frames): the buffer, or a hold charging. */
export function earlyBy(mark: InputMark): number {
  return Math.max(0, mark.at - mark.down)
}

/** What the bar says of the event (its lane names the key): held for a heavy, or pressed early. */
function eventLabel(mark: InputMark): string {
  const early = earlyBy(mark)
  if (isSwapKey(mark)) {
    // the SWAP lane holds three keys: the press says which
    return early >= SAME ? `${mark.key} +${frameText(early)}f` : String(mark.key)
  }
  if (mark.state === 'hold') {
    return `HOLD ${frameText(early)}f`
  }
  return early >= SAME && mark.state !== 'swap' && mark.state !== 'gate' ? `+${frameText(early)}f` : ''
}

/** The key's marks grouped by key-down: events with the same key-down are one press of the key. */
function strokes(timeline: SimTimeline, key: string): Stroke[] {
  const marks = inputMarks(timeline)
    .filter((mark) => keyOf(mark) === key)
    .sort((a, b) => a.down - b.down || a.at - b.at)
  const out: Stroke[] = []
  for (const mark of marks) {
    const last = out.at(-1)
    if (
      last !== undefined &&
      mark.up !== null &&
      last.up !== null &&
      Math.abs(mark.down - last.down) < SAME
    ) {
      last.up = Math.max(last.up, mark.up)
      last.marks.push(mark)
    } else {
      out.push({ down: mark.down, up: mark.up, marks: [mark] })
    }
  }
  return out
}

/**
 * The key held down, as the combat tracker draws it: a solid tick where it went down, a see-through bar a little lower
 * while it is held, ending where it came up. A stroke with no key-up known (a swap press, a row no key event starts)
 * is only the tick, on the frame it came out.
 */
function drawHeld({ ctx, view }: Scene, stroke: Stroke, top: number, tone: string) {
  if (stroke.up === null) {
    ctx.fillStyle = tone
    ctx.fillRect(Math.round(laneX(view, stroke.marks[0].at)) - 1, top - 2, 3, BAR_H + 4)
    return
  }
  const x0 = Math.round(laneX(view, stroke.down))
  const x1 = Math.max(x0 + 1, Math.round(laneX(view, stroke.up)))
  ctx.fillStyle = alpha(tone, 0.35)
  ctx.fillRect(x0, top, x1 - x0, BAR_H)
  ctx.fillStyle = tone
  ctx.fillRect(x0, top - 1, 2, BAR_H + 2)
}

/**
 * An event of the key-down: where it came out (a tick in its character's color), where its hold registered (a green
 * notch), and the buffer: a yellow line from where the event came in to where the game ran it, ending in a diamond.
 */
function drawEvent({ ctx, view, p }: Scene, mark: InputMark, top: number, tone: string) {
  if (mark.up === null) {
    return
  }
  const cy = top + BAR_H / 2
  const xRan = laneX(view, mark.at)
  ctx.fillStyle = tone
  ctx.fillRect(Math.round(xRan), top, 1, BAR_H)
  if (mark.fired == null) {
    return
  }
  const xIn = Math.round(laneX(view, mark.fired))
  if (mark.state === 'hold') {
    ctx.fillStyle = p.green
    ctx.fillRect(xIn - 1, top - 3, 2, BAR_H + 6)
    ctx.beginPath()
    ctx.moveTo(xIn - 3.5, top - 4)
    ctx.lineTo(xIn + 3.5, top - 4)
    ctx.lineTo(xIn, top - 0.5)
    ctx.closePath()
    ctx.fill()
  }
  if (mark.at - mark.fired < SAME) {
    return
  }
  ctx.fillStyle = p.yellow
  ctx.fillRect(xIn, Math.round(cy) - 0.5, Math.max(1, xRan - xIn), 1)
  ctx.beginPath()
  ctx.moveTo(xRan, cy - 3.5)
  ctx.lineTo(xRan + 3.5, cy)
  ctx.lineTo(xRan, cy + 3.5)
  ctx.lineTo(xRan - 3.5, cy)
  ctx.closePath()
  ctx.fill()
}

/** The stroke's events over its bar, on a plate of the lane's background so no bar runs through them. */
function drawLabel({ ctx, view, p }: Scene, stroke: Stroke, top: number) {
  const text = stroke.marks.map(eventLabel).filter(Boolean).join(' · ')
  if (text === '') {
    return
  }
  const x = Math.round(laneX(view, Math.min(stroke.down, ...stroke.marks.map((mark) => mark.at))))
  ctx.font = LABEL_FONT
  const width = ctx.measureText(text).width
  ctx.fillStyle = p.bg
  ctx.fillRect(x - 1, top, width + 3, 10)
  ctx.fillStyle = p.muted
  ctx.fillText(text, x, top + 8)
}

/**
 * A key's lane in two lines: the labels on top, the key-downs under them, then their events. A key-down is in the
 * color of the character its first event went to, each event in its own character's.
 */
export function drawInputs(scene: Scene, lane: Lane, colors: Map<number, string>) {
  if (lane.key === undefined) {
    return
  }
  const { p } = scene
  const tone = (mark: InputMark) => (mark.key === null ? p.dim : (colors.get(mark.character) ?? p.character))
  const list = strokes(scene.timeline, lane.key)
  const top = lane.y + lane.h - BAR_H - 5
  list.forEach((stroke) => drawHeld(scene, stroke, top, tone(stroke.marks[0])))
  list.forEach((stroke) => stroke.marks.forEach((mark) => drawEvent(scene, mark, top, tone(mark))))
  list.forEach((stroke) => drawLabel(scene, stroke, lane.y + 2))
}

/** The event under the cursor: of the key-down it is in, or a few pixels from, the one that came out nearest. */
export function pickInput(timeline: SimTimeline, lane: Lane, view: View, frame: number): InputMark | null {
  if (lane.key === undefined) {
    return null
  }
  const near = NEAR_PX / view.zoom
  const stroke = strokes(timeline, lane.key).find(
    (one) =>
      frame >= one.down - near && frame <= Math.max(one.up ?? 0, ...one.marks.map((mark) => mark.at)) + near,
  )
  if (stroke === undefined) {
    return null
  }
  return stroke.marks.reduce((best, mark) =>
    Math.abs(mark.at - frame) < Math.abs(best.at - frame) ? mark : best,
  )
}
