import { alpha, MIN_BAR_PX, INSET, type Scene } from './simDrawBase'
import { drawCastBody, drawNoSwap, drawPresence, hoverOutline } from './simDrawField'
import { laneX, type Lane } from './simLayout'
import type { SimCast, SimHit } from './simTypes'

// v1 timeline.js: hit dots r 2, lingering diamonds r 3.5
const CHAIN_H = 3
const DOT_R = 2
const DIAMOND_R = 3.5

type Bar = { x0: number; x1: number; top: number; h: number }

const patterns = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasPattern | string>>()

/** v1's freeze hatch (timeline.js motion stop): a dark veil, then light diagonal lines every 6 px. */
const FREEZE_FILL = 'rgba(16, 18, 24, 0.30)'
const FREEZE_LINE = 'rgba(230, 236, 250, 0.32)'

/** The freeze hatch: built once per canvas and color, not on every draw. */
function hatch(ctx: CanvasRenderingContext2D, color: string): CanvasPattern | string {
  const known = patterns.get(ctx) ?? new Map<string, CanvasPattern | string>()
  patterns.set(ctx, known)
  const cached = known.get(color)
  if (cached !== undefined) {
    return cached
  }
  const made = buildHatch(ctx, color)
  known.set(color, made)
  return made
}

function buildHatch(ctx: CanvasRenderingContext2D, color: string): CanvasPattern | string {
  const tile = document.createElement('canvas')
  tile.width = 6
  tile.height = 6
  const t = tile.getContext('2d')
  if (t === null) {
    return color
  }
  t.strokeStyle = color
  t.lineWidth = 1
  t.beginPath()
  // the diagonal and its two corner ends, so the tiles join into unbroken lines
  for (const shift of [-6, 0, 6]) {
    t.moveTo(shift, 6)
    t.lineTo(shift + 6, 0)
  }
  t.stroke()
  return ctx.createPattern(tile, 'repeat') ?? color
}

/** Hitstop and the motion stop's freeze alike: the stretch of the cast its character's time scale held below 1. */
function drawHitstop({ ctx, timeline, view }: Scene, cast: SimCast, bar: Bar) {
  const pattern = hatch(ctx, FREEZE_LINE)
  // a hitstop slows only the character who landed the hit (its own time scale)
  for (const span of timeline.scale.filter((one) => one.character === cast.character)) {
    const a = Math.max(span.start, cast.start)
    const b = Math.min(span.end, cast.end)
    if (b > a) {
      const x = laneX(view, a)
      const w = Math.max(1, (b - a) * view.zoom)
      ctx.fillStyle = FREEZE_FILL
      ctx.fillRect(x, bar.top, w, bar.h)
      ctx.fillStyle = pattern
      ctx.fillRect(x, bar.top, w, bar.h)
    }
  }
}

function drawWindows({ ctx, view, p }: Scene, cast: SimCast, bar: Bar) {
  ctx.fillStyle = p.green
  for (const [open, close] of cast.chains) {
    const x = laneX(view, open)
    ctx.fillRect(x, bar.top + bar.h - CHAIN_H, Math.max(2, laneX(view, close) - x), CHAIN_H)
  }
  if (cast.endSkill !== null) {
    const x = Math.round(laneX(view, cast.endSkill))
    ctx.fillStyle = p.red
    ctx.fillRect(x - 1, bar.top, 2, bar.h)
    ctx.beginPath()
    ctx.moveTo(x - 4, bar.top - 5)
    ctx.lineTo(x + 4, bar.top - 5)
    ctx.lineTo(x, bar.top)
    ctx.fill()
  }
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath()
  ctx.moveTo(x, y - DIAMOND_R)
  ctx.lineTo(x + DIAMOND_R, y)
  ctx.lineTo(x, y + DIAMOND_R)
  ctx.lineTo(x - DIAMOND_R, y)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

function drawHits({ ctx, view, p }: Scene, cast: SimCast, hits: SimHit[], bar: Bar) {
  const y = bar.top + bar.h / 2
  const lingering = hits.filter((hit) => hit.at > cast.end)
  const last = lingering.at(-1)
  if (last !== undefined) {
    ctx.save()
    ctx.strokeStyle = alpha(p.character, 0.4)
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(bar.x1, y)
    ctx.lineTo(laneX(view, last.at), y)
    ctx.stroke()
    ctx.restore()
  }
  ctx.fillStyle = p.character
  for (const hit of hits.filter((one) => one.at <= cast.end)) {
    ctx.beginPath()
    ctx.arc(laneX(view, hit.at), y, DOT_R, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = alpha(p.character, 0.65)
  ctx.strokeStyle = p.character
  ctx.lineWidth = 1
  lingering.forEach((hit) => diamond(ctx, laneX(view, hit.at), y))
}

export function drawCasts(scene: Scene, lane: Lane) {
  // the lane's character's casts, in its color
  const p = { ...scene.p, character: lane.color ?? scene.p.character }
  const own = { ...scene, p }
  const { ctx, timeline, view, focus } = scene
  const edge = view.zoom >= 2 ? 4 : view.zoom >= 0.5 ? 2 : 1
  drawPresence(own, lane, p.character)
  for (const cast of timeline.casts.filter((one) => one.character === lane.character)) {
    const x0 = laneX(view, cast.start)
    const x1 = Math.max(laneX(view, cast.end), x0 + MIN_BAR_PX)
    const bar: Bar = { x0, x1, top: lane.y + INSET, h: lane.h - INSET * 2 }
    const hits = timeline.hits.filter((hit) => hit.row === cast.row && hit.character === cast.character)
    const lastHit = hits.at(-1)?.at ?? cast.end
    if (Math.max(bar.x1, laneX(view, lastHit)) < view.labelWidth || bar.x0 > view.width) {
      continue
    }
    drawCastBody(own, cast, bar)
    drawHitstop(own, cast, bar)
    drawWindows(own, cast, bar)
    ctx.fillStyle = p.character
    ctx.fillRect(Math.round(bar.x0), bar.top, edge, bar.h)
    drawHits(own, cast, hits, bar)
    if (focus.hoverRow === cast.row) {
      hoverOutline(ctx, p.character, bar)
    }
  }
  if (focus.noSwap) {
    drawNoSwap(own, lane)
  }
}
