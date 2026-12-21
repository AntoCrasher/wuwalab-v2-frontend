import { alpha, MIN_BAR_PX, INSET, type Scene } from './simDrawBase'
import { drawCastBody, drawNoSwap, drawPresence, hoverOutline } from './simDrawField'
import { FREEZE_FILL, FREEZE_LINE, hatchPattern } from '../hatch'
import { laneX, onLane, type Lane } from './simLayout'
import { hitKey } from './simPick'
import { dealsDamage, hitOwner } from './hitDamage'
import type { SimCast, SimHit, SimTimeline } from './simTypes'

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

/** a JCC window that is switched off */
const OFF_ALPHA = 0.3

/** Each land roll's jump window on its own line under the cast bar, a mark at each jump it swallowed. */
function drawLandRolls({ ctx, timeline, view, p }: Scene, lane: Lane) {
  const top = lane.y + lane.h - INSET + 1
  ctx.fillStyle = p.landRoll
  for (const roll of (timeline.landRolls ?? []).filter((one) => one.character === lane.character)) {
    const x = laneX(view, roll.start)
    ctx.fillRect(x, top, Math.max(2, laneX(view, roll.end) - x), CHAIN_H)
    for (const at of roll.swallowed) {
      ctx.fillRect(Math.round(laneX(view, at)) - 1, top - 2, 2, CHAIN_H + 4)
    }
  }
}

/** The frames a jump is a JCC on, on the land roll's line (a roll's jump never is one); faint where switched off. */
function drawJccWindows({ ctx, timeline, view, p }: Scene, lane: Lane) {
  const top = lane.y + lane.h - INSET + 1
  ctx.fillStyle = p.jcc
  for (const one of (timeline.jccWindows ?? []).filter((window) => window.character === lane.character)) {
    const x = laneX(view, one.start)
    ctx.globalAlpha = one.on ? 1 : OFF_ALPHA
    ctx.fillRect(x, top, Math.max(2, laneX(view, one.end) - x), CHAIN_H)
  }
  ctx.globalAlpha = 1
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

const NONE: SimHit[] = []
const byBar = new WeakMap<SimHit[], Map<string, SimHit[]>>()

/** The hits a cast's bar shows, by `row:character`, worked out once per run: a tile draw looks them up. */
function barHits(timeline: SimTimeline): Map<string, SimHit[]> {
  const known = byBar.get(timeline.hits)
  if (known !== undefined) {
    return known
  }
  const map = new Map<string, SimHit[]>()
  for (const hit of timeline.hits) {
    if (dealsDamage(hit) && hit.status === undefined && hitOwner(hit) === hit.character) {
      const key = `${hit.row}:${hit.character}`
      const list = map.get(key)
      if (list === undefined) {
        map.set(key, [hit])
      } else {
        list.push(hit)
      }
    }
  }
  byBar.set(timeline.hits, map)
  return map
}

const loose = new WeakMap<SimHit[], Map<number, SimHit[]>>()

/** By owner, the hits dealt on another character's row (a Tune Rupture Response); worked out once per run. */
function looseHits(timeline: SimTimeline): Map<number, SimHit[]> {
  const known = loose.get(timeline.hits)
  if (known !== undefined) {
    return known
  }
  const map = new Map<number, SimHit[]>()
  for (const hit of timeline.hits) {
    const owner = hitOwner(hit)
    if (owner !== hit.character && dealsDamage(hit) && hit.status === undefined) {
      map.set(owner, [...(map.get(owner) ?? []), hit])
    }
  }
  loose.set(timeline.hits, map)
  return map
}

/** The lane's character's hits on another character's row: a dot each at the lane's middle, in the character's color. */
function drawLooseHits(scene: Scene, lane: Lane) {
  const { ctx, timeline, view, p } = scene
  const hits = looseHits(timeline).get(lane.character ?? -1) ?? NONE
  const y = lane.y + lane.h / 2
  ctx.fillStyle = p.character
  for (const hit of hits) {
    const x = laneX(view, hit.at)
    if (x >= view.labelWidth && x <= view.width) {
      ctx.beginPath()
      ctx.arc(x, y, DOT_R, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  drawRings(scene, hits, (hit) => laneX(view, hit.at), y)
}

export function drawCasts(scene: Scene, lane: Lane) {
  // the lane's character's casts, in its color
  const p = { ...scene.p, character: lane.color ?? scene.p.character }
  const own = { ...scene, p }
  const { ctx, timeline, view, focus } = scene
  const edge = view.zoom >= 2 ? 4 : view.zoom >= 0.5 ? 2 : 1
  if (lane.echo !== true) {
    drawPresence(own, lane, p.character)
  }
  const drawn = barHits(timeline)
  for (const cast of timeline.casts.filter((one) => onLane(one, lane))) {
    const x0 = laneX(view, cast.start)
    const x1 = Math.max(laneX(view, cast.end), x0 + MIN_BAR_PX)
    const bar: Bar = { x0, x1, top: lane.y + INSET, h: lane.h - INSET * 2 }
    // a 0% hit (Toughness only) deals no damage: not drawn
    // an echo body's casts have no row: their hits show on no bar
    // a negative status's tick is no one's: it is the MISC row's mark
    const hits = cast.echo === undefined ? (drawn.get(`${cast.row}:${cast.character}`) ?? NONE) : NONE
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
  if (lane.echo !== true) {
    drawLooseHits(own, lane)
    drawLandRolls(scene, lane)
    drawJccWindows(scene, lane)
  }
}
