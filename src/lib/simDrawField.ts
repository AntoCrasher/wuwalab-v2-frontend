import { alpha, INSET, type Scene } from './simDrawBase'
import { laneX, type Lane } from './simLayout'
import type { SimCast, SimField } from './simTypes'

type Piece = { a: number; b: number; state: 'on' | SimField['state'] }

/**
 * v1 timeline.js's on-field split: a cast is solid while its character is on field (0.55), dim with a faint outline
 * once a swap left it on field without control (0.18), dimmer with a dashed outline in the 0.3 s dissolve before the
 * hide (still playing: a swap back keeps it). Time on field after the cast ended is v1's presence bar: 0.10, the
 * dissolve 0.05, no outline and no edge marker.
 */
const CAST_FILL: Record<Piece['state'], number> = { on: 0.55, staying: 0.18, dissolve: 0.08 }
const PRESENCE_FILL: Record<SimField['state'], number> = { staying: 0.1, dissolve: 0.05 }
const OUTLINE = 0.4

export function fieldOf(scene: Scene, character: number): SimField[] {
  return scene.timeline.field.filter((one) => one.character === character)
}

/** [a, b] cut by the windows: each piece with where its character was. */
export function piecesOf(a: number, b: number, windows: SimField[]): Piece[] {
  const pieces: Piece[] = []
  let cursor = a
  for (const stay of windows.filter((one) => one.end > a && one.start < b)) {
    const start = Math.max(a, stay.start)
    if (start > cursor) {
      pieces.push({ a: cursor, b: start, state: 'on' })
    }
    const end = Math.min(b, stay.end)
    pieces.push({ a: start, b: end, state: stay.state })
    cursor = end
  }
  if (b > cursor) {
    pieces.push({ a: cursor, b, state: 'on' })
  }
  return pieces
}

type Rect = { x0: number; x1: number; top: number; h: number }
type Span = { a: number; b: number }

/**
 * v1's barStrokeW: 2 px from 0.8 px a frame, 1 px below, none under 0.25 (too narrow to read). The dissolve is dashed,
 * and open on the left where it goes on from the staying piece's outline.
 */
function outline(ctx: CanvasRenderingContext2D, zoom: number, rect: Rect, edge: 'solid' | 'dashed' | 'open') {
  if (zoom < 0.25) {
    return
  }
  const width = zoom >= 0.8 ? 2 : 1
  const half = width / 2
  const [left, right, top, bottom] = [
    rect.x0 + half,
    Math.max(rect.x0 + half, rect.x1 - half),
    rect.top + half,
    rect.top + rect.h - half,
  ]
  ctx.save()
  ctx.lineWidth = width
  ctx.setLineDash(edge === 'solid' ? [] : [4, 3])
  ctx.beginPath()
  ctx.moveTo(edge === 'open' ? rect.x0 : left, top)
  ctx.lineTo(right, top)
  ctx.lineTo(right, bottom)
  ctx.lineTo(edge === 'open' ? rect.x0 : left, bottom)
  if (edge !== 'open') {
    ctx.closePath()
  }
  ctx.stroke()
  ctx.restore()
}

/** The cast's bar, piece by piece; `bar.x1` its drawn end (a short cast is widened to stay visible). */
export function drawCastBody(scene: Scene, cast: SimCast, bar: Rect) {
  const { ctx, view, p } = scene
  let before: Piece['state'] | null = null
  for (const piece of piecesOf(cast.start, cast.end, fieldOf(scene, cast.character))) {
    const rect = {
      x0: Math.max(bar.x0, laneX(view, piece.a)),
      x1: piece.b >= cast.end ? bar.x1 : laneX(view, piece.b),
      top: bar.top,
      h: bar.h,
    }
    if (rect.x1 <= rect.x0) {
      continue
    }
    ctx.fillStyle = alpha(p.character, CAST_FILL[piece.state])
    ctx.fillRect(rect.x0, rect.top, rect.x1 - rect.x0, rect.h)
    if (piece.state !== 'on') {
      ctx.strokeStyle = alpha(p.character, OUTLINE)
      const dissolve = before === 'staying' ? 'open' : 'dashed'
      outline(ctx, view.zoom, rect, piece.state === 'dissolve' ? dissolve : 'solid')
    }
    before = piece.state
  }
}

/** v1's hover outline: the whole cast, on field or not, in its color (1.5 px, 0.85). */
export function hoverOutline(ctx: CanvasRenderingContext2D, color: string, bar: Rect) {
  ctx.save()
  ctx.setLineDash([])
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.globalAlpha = 0.85
  ctx.strokeRect(bar.x0 + 0.75, bar.top + 0.75, bar.x1 - bar.x0 - 1.5, bar.h - 1.5)
  ctx.restore()
}

/** `span` with the casts cut out of it. */
function withoutCasts(span: Span, casts: SimCast[]): Span[] {
  return casts.reduce<Span[]>(
    (free, cast) =>
      free.flatMap((one) =>
        cast.end <= one.a || cast.start >= one.b
          ? [one]
          : [
              { a: one.a, b: cast.start },
              { a: cast.end, b: one.b },
            ].filter((part) => part.b > part.a),
      ),
    [span],
  )
}

/** Time on field after the swap with no cast running: v1's presence bar. */
export function drawPresence(scene: Scene, lane: Lane, color: string) {
  const { ctx, timeline, view } = scene
  const { character } = lane
  if (character === undefined) {
    return
  }
  const casts = timeline.casts.filter((one) => one.character === character)
  for (const stay of fieldOf(scene, character)) {
    ctx.fillStyle = alpha(color, PRESENCE_FILL[stay.state])
    for (const free of withoutCasts({ a: stay.start, b: stay.end }, casts)) {
      ctx.fillRect(laneX(view, free.a), lane.y + INSET, (free.b - free.a) * view.zoom, lane.h - INSET * 2)
    }
  }
}

/** 角色.Common.BUFF通用标识.不能切人: no swap out while the character holds it (CooperationController.TryCooperate). */
const NO_SWAP = '角色.Common.BUFF通用标识.不能切人'

/** The character's no-swap windows over its lane: a red wash with a red top edge (the chain window is the bottom). */
export function drawNoSwap(scene: Scene, lane: Lane) {
  const { ctx, timeline, view, p } = scene
  const top = lane.y + INSET
  const h = lane.h - INSET * 2
  for (const row of timeline.tags.filter(
    (one) => one.character === lane.character && one.label === NO_SWAP,
  )) {
    for (const [start, end] of row.spans) {
      const x = laneX(view, start)
      const w = Math.max(1, (end - start) * view.zoom)
      ctx.fillStyle = alpha(p.red, 0.16)
      ctx.fillRect(x, top, w, h)
      ctx.fillStyle = alpha(p.red, 0.85)
      ctx.fillRect(x, top, w, 2)
    }
  }
}
