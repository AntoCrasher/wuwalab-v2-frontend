import { laneX, type Lane, type View } from './simLayout'
import type { SimCast, SimHit, SimTimeline } from './simTypes'

export type Palette = {
  bg: string
  surface: string
  border: string
  borderLight: string
  text: string
  muted: string
  dim: string
  green: string
  red: string
  pink: string
  cyan: string
  purple: string
  character: string
}

export type Focus = { hoverRow: number | null }

export type Scene = {
  ctx: CanvasRenderingContext2D
  timeline: SimTimeline
  view: View
  p: Palette
  focus: Focus
}

// v1 timeline.js: BAR_INSET 6, MIN_BAR_PX 5, on-field fill 0.55, hit dots r 2, lingering diamonds r 3.5
export const INSET = 6
export const MIN_BAR_PX = 5
const CHAIN_H = 3
const DOT_R = 2
const DIAMOND_R = 3.5

type Bar = { x0: number; x1: number; top: number; h: number }

export function alpha(hex: string, value: number): string {
  const n = Number.parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${value})`
}

const patterns = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasPattern | string>>()

/** The hitlag hatch: built once per canvas and color, not on every draw. */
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
  t.lineWidth = 1.5
  t.beginPath()
  t.moveTo(0, 6)
  t.lineTo(6, 0)
  t.stroke()
  return ctx.createPattern(tile, 'repeat') ?? color
}

function drawHitstop({ ctx, timeline, view, p }: Scene, cast: SimCast, bar: Bar) {
  const pattern = hatch(ctx, p.pink)
  for (const span of timeline.scale) {
    const a = Math.max(span.start, cast.start)
    const b = Math.min(span.end, cast.end)
    if (b > a) {
      const x = laneX(view, a)
      const w = Math.max(1, (b - a) * view.zoom)
      ctx.fillStyle = alpha(p.pink, 0.22)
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
  const { ctx, timeline, view, p, focus } = scene
  const edge = view.zoom >= 2 ? 4 : view.zoom >= 0.5 ? 2 : 1
  for (const cast of timeline.casts) {
    const x0 = laneX(view, cast.start)
    const x1 = Math.max(laneX(view, cast.end), x0 + MIN_BAR_PX)
    const bar: Bar = { x0, x1, top: lane.y + INSET, h: lane.h - INSET * 2 }
    const hits = timeline.hits.filter((hit) => hit.row === cast.row)
    const lastHit = hits.at(-1)?.at ?? cast.end
    if (Math.max(bar.x1, laneX(view, lastHit)) < view.labelWidth || bar.x0 > view.width) {
      continue
    }
    const on = focus.hoverRow === cast.row
    ctx.fillStyle = alpha(p.character, on ? 0.75 : 0.55)
    ctx.fillRect(bar.x0, bar.top, bar.x1 - bar.x0, bar.h)
    drawHitstop(scene, cast, bar)
    drawWindows(scene, cast, bar)
    ctx.fillStyle = p.character
    ctx.fillRect(Math.round(bar.x0), bar.top, edge, bar.h)
    drawHits(scene, cast, hits, bar)
  }
}
