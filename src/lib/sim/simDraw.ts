import { alpha, type Palette, type Scene } from './simDrawBase'
import { drawCasts } from './simDrawCasts'
import { drawInputs } from './simDrawInputs'
import { drawLoop } from './simDrawLoop'
import { drawMisc } from './simDrawMisc'
import { drawSelection } from './simDrawSelection'
import { drawRoundEnd } from './simRoundEnd'
import { drawStops } from './simStops'
import { frameAt, LABEL_PAD, laneX, MIN_LABEL_WIDTH, type Lane, type View } from './simLayout'
import type { SimSpanRow } from './simTypes'

export type { Focus, Marks, Palette, Scene } from './simDrawBase'

const MINOR = 10
const MAJOR = 60
const WIDE_LABELS = 300
const RULER_FONT = '9px "IBM Plex Mono", monospace'
export const NAME_FONT = 'bold 11px "Albert Sans", sans-serif'

// past the edges, so a label straddling two tiles is drawn whole in both
const EDGE = 30

function ticks(view: View, step: number, each: (x: number, frame: number) => void) {
  const first = Math.ceil(frameAt(view, view.labelWidth - EDGE) / step) * step
  for (let frame = first; laneX(view, frame) <= view.width + EDGE; frame += step) {
    each(Math.round(laneX(view, frame)), frame)
  }
}

function drawRuler({ ctx, view, p }: Scene, lane: Lane) {
  const bottom = lane.y + lane.h
  ctx.fillStyle = p.surface
  ctx.fillRect(0, lane.y, view.width, lane.h)
  ctx.fillStyle = p.border
  ticks(view, MINOR, (x) => ctx.fillRect(x, bottom - 4, 1, 4))
  ctx.fillStyle = p.borderLight
  ticks(view, MAJOR, (x) => ctx.fillRect(x, bottom - 10, 1, 10))
  ctx.fillStyle = p.dim
  ctx.font = RULER_FONT
  ctx.textAlign = 'center'
  ticks(view, view.zoom >= 1 ? MAJOR : WIDE_LABELS, (x, frame) => ctx.fillText(String(frame), x, bottom - 3))
  ctx.textAlign = 'left'
}

/** Who is on field: from the start the first caster's color, then each swap's incoming's. */
function drawField({ ctx, timeline, view, p }: Scene, lane: Lane, colors: Map<number, string>) {
  ctx.fillStyle = p.surface
  ctx.fillRect(0, lane.y, view.width, lane.h)
  const first = timeline.swaps[0]?.from ?? timeline.casts[0]?.character ?? 0
  const stretches = [{ at: 0, who: first }, ...timeline.swaps.map((swap) => ({ at: swap.at, who: swap.to }))]
  stretches.forEach((stretch, index) => {
    const x0 = laneX(view, stretch.at)
    const x1 = laneX(view, stretches[index + 1]?.at ?? timeline.end)
    ctx.fillStyle = alpha(colors.get(stretch.who) ?? p.character, 0.75)
    ctx.fillRect(x0, lane.y, x1 - x0, lane.h)
  })
}

function drawScale({ ctx, timeline, view, p }: Scene, lane: Lane) {
  const top = lane.y + 4
  const h = lane.h - 8
  ctx.fillStyle = alpha(p.pink, 0.5)
  for (const span of timeline.scale) {
    const x = laneX(view, span.start)
    const w = Math.max(1, (span.end - span.start) * view.zoom)
    ctx.fillRect(x, top + h * span.value, w, h * (1 - span.value))
  }
}

function drawSpans({ ctx, view }: Scene, row: SimSpanRow, lane: Lane, color: string) {
  ctx.fillStyle = alpha(color, 0.55)
  for (const [start, end] of row.spans) {
    ctx.fillRect(laneX(view, start), lane.y + 3, Math.max(2, (end - start) * view.zoom), lane.h - 6)
  }
}

function drawLane(scene: Scene, lane: Lane, colors: Map<number, string>) {
  const { ctx, view, p } = scene
  if (lane.kind === 'ruler') {
    drawRuler(scene, lane)
    return
  }
  if (lane.kind === 'field') {
    drawField(scene, lane, colors)
    return
  }
  ctx.fillStyle = p.border
  ctx.fillRect(0, lane.y + lane.h - 1, view.width, 1)
  if (lane.kind === 'casts') {
    if (lane.empty !== true) {
      drawCasts(scene, lane)
    }
  } else if (lane.kind === 'misc') {
    drawMisc(scene, lane)
  } else if (lane.kind === 'inputs') {
    drawInputs(scene, lane, colors)
  } else if (lane.kind === 'scale') {
    drawScale(scene, lane)
  } else if (lane.kind === 'span' && lane.row !== undefined) {
    drawSpans(scene, lane.row, lane, lane.tone === 'buff' ? p.purple : p.cyan)
  }
}

/** A lane with a name cell as v1 draws it: its color down the left edge, its name in that color. */
function isNamed(lane: Lane): boolean {
  return lane.kind === 'casts' || lane.kind === 'misc'
}

function labelColor(lane: Lane, p: Palette): string {
  return isNamed(lane) ? (lane.color ?? p.character) : lane.kind === 'section' ? p.muted : p.dim
}

/** The fixed label column: its own canvas, `width` wide, not moved by a pan. */
export function drawLabels(ctx: CanvasRenderingContext2D, lanes: Lane[], width: number, p: Palette) {
  const height = ctx.canvas.height / (window.devicePixelRatio || 1)
  const view = { labelWidth: width }
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, view.labelWidth, height)
  ctx.textAlign = 'right'
  for (const lane of lanes) {
    if (isNamed(lane)) {
      ctx.fillStyle = lane.empty === true ? p.border : (lane.color ?? p.character)
      ctx.fillRect(0, lane.y, 3, lane.h)
      ctx.fillStyle = p.border
      ctx.fillRect(0, lane.y + lane.h - 1, view.labelWidth, 1)
    }
    ctx.fillStyle = labelColor(lane, p)
    ctx.font = isNamed(lane) ? NAME_FONT : RULER_FONT
    ctx.fillText(lane.label, view.labelWidth - 8, lane.y + lane.h / 2 + 4, view.labelWidth - 16)
  }
  ctx.textAlign = 'left'
  ctx.fillStyle = p.border
  ctx.fillRect(view.labelWidth - 1, 0, 1, height)
}

function drawGrid({ ctx, view, p }: Scene, top: number, height: number) {
  ctx.fillStyle = alpha(p.borderLight, 0.25)
  ticks(view, MAJOR, (x) => ctx.fillRect(x, top, 1, height))
}

/** One tile of the lanes: `view.scrollX` is where the tile starts on the content, `view.labelWidth` 0. */
export function drawTile(scene: Scene, lanes: Lane[]) {
  const { ctx, view, p } = scene
  const height = ctx.canvas.height / (window.devicePixelRatio || 1)
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, view.width, height)
  const rowsTop = lanes.find((lane) => lane.kind === 'casts')?.y ?? 0
  drawGrid(scene, rowsTop, height - rowsTop)
  const colors = new Map(
    lanes.flatMap((lane) =>
      lane.character === undefined || lane.color === undefined ? [] : [[lane.character, lane.color] as const],
    ),
  )
  lanes.forEach((lane) => drawLane(scene, lane, colors))
  drawStops(
    scene,
    lanes.find((lane) => lane.kind === 'ruler'),
    rowsTop,
    height,
  )
  drawRoundEnd(scene, rowsTop, height)
  const rulerHeight = lanes.find((lane) => lane.kind === 'ruler')?.h ?? 0
  drawLoop(scene, rulerHeight, height)
  drawSelection(scene, rulerHeight, height)
}

/** v1: the label column fits the longest name, at least 68px, plus 16. */
export function labelWidth(lanes: Lane[]): number {
  const ctx = document.createElement('canvas').getContext('2d')
  if (ctx === null) {
    return MIN_LABEL_WIDTH + LABEL_PAD
  }
  const widths = lanes.map((lane) => {
    ctx.font = isNamed(lane) ? NAME_FONT : RULER_FONT
    return ctx.measureText(lane.label).width
  })
  return Math.ceil(Math.max(MIN_LABEL_WIDTH, ...widths)) + LABEL_PAD
}
