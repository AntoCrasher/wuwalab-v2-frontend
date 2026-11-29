import { alpha, MIN_BAR_PX, INSET, type Scene } from './simDrawBase'
import { drawCastBody, drawNoSwap, drawPresence, hoverOutline } from './simDrawField'
import { FREEZE_FILL, FREEZE_LINE, hatchPattern } from '../hatch'
import { laneX, type Lane } from './simLayout'
import { hitKey } from './simPick'
import type { SimCast, SimHit, SimLandRoll } from './simTypes'

// v1 timeline.js: hit dots r 2, lingering diamonds r 3.5
const CHAIN_H = 3
const DOT_R = 2
const DIAMOND_R = 3.5
const RING_R = 5

type Bar = { x0: number; x1: number; top: number; h: number }

/** Hitstop and the motion stop's freeze alike: the stretch of the cast its character's time scale held below 1. */
function drawHitstop({ ctx, timeline, view }: Scene, cast: SimCast, bar: Bar) {
  const pattern = hatchPattern(ctx, FREEZE_LINE)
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

/**
 * Each landing into the roll on its own line under the cast bar (the chain line sits on the bar's bottom edge): blue
 * while the roll plays, faint where a montage holds it frozen, a tick where its jump exit opens.
 */
function drawLandRolls({ ctx, timeline, view, p }: Scene, lane: Lane) {
  const top = lane.y + lane.h - INSET + 1
  for (const roll of (timeline.landRolls ?? []).filter((one) => one.character === lane.character)) {
    const x = laneX(view, roll.start)
    ctx.fillStyle = alpha(p.blue, 0.3)
    ctx.fillRect(x, top, Math.max(2, laneX(view, roll.end) - x), CHAIN_H)
    ctx.fillStyle = p.blue
    for (const [from, to] of playing(roll)) {
      ctx.fillRect(laneX(view, from), top, Math.max(1, (to - from) * view.zoom), CHAIN_H)
    }
    if (roll.jumpExit !== null) {
      ctx.fillStyle = p.text
      ctx.fillRect(Math.round(laneX(view, roll.jumpExit)) - 1, top - 1, 2, CHAIN_H + 2)
    }
  }
}

/** The roll's stretches outside its frozen ones. */
function playing(roll: SimLandRoll): [number, number][] {
  const out: [number, number][] = []
  let from = roll.start
  for (const [a, b] of roll.frozen) {
    if (a > from) {
      out.push([from, a])
    }
    from = Math.max(from, b)
  }
  return roll.end > from ? [...out, [from, roll.end]] : out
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

/** The hits the hover card counts: a ring around each. */
function drawRings({ ctx, focus }: Scene, hits: SimHit[], x: (hit: SimHit) => number, y: number) {
  const picked = hits.filter((hit) => focus.hits.has(hitKey(hit)))
  if (picked.length === 0) {
    return
  }
  ctx.save()
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 1.5
  for (const hit of picked) {
    ctx.beginPath()
    ctx.arc(x(hit), y, RING_R, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawHits(scene: Scene, cast: SimCast, hits: SimHit[], bar: Bar) {
  const { ctx, view, p } = scene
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
  drawRings(scene, hits, (hit) => laneX(view, hit.at), y)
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
    // a 0% hit (Toughness only) deals no damage: not drawn
    const hits = timeline.hits.filter(
      (hit) => hit.row === cast.row && hit.character === cast.character && hit.mv !== 0,
    )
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
  drawLandRolls(scene, lane)
}
