import { alpha, type Scene } from './simDrawBase'
import { drawHeals } from './simDrawHeals'
import { laneX, type Lane, type View } from './simLayout'
import { miscStatuses } from './simEnemyEffects'
import { seenAt, statusColor, type SimStatuses, type StatusEvent, type StatusKind } from './simStatuses'

/**
 * v1's MISC row (timeline.js 794-878): three lanes around the row's middle, every mark in its status's color. Middle:
 * a dot where a status is applied, a ring where stacks are taken off it by a kit (removed; consumed: a triangle pointing down) or
 * lost (expired, over the limit). Bottom: a diamond at each tick and detonation. The top lane is v1's heals and
 * shields (`simDrawHeals`). The enemy effects' stack changes are marked the same way, in each effect's own color.
 */
const LANE_Y = { changes: 0, damage: 14 } as const
const DOT = 3
const DIAMOND = 4
const RING_FILL = '#13151a'
/** a consume (the game's consume, which other kits react to): half the width of its triangle */
const TRIANGLE = 4
// v1: MISC_PX 10 sideways, MISC_LANE_PX 7 up and down
const NEAR_PX = 10
const NEAR_LANE_PX = 7
const PAUSE_H = 3
// one moment on the server's clock and on the client's are 0.1f apart (a status's change and the effect it becomes)
const SAME_MOMENT = 0.11

const DAMAGE: readonly StatusKind[] = ['tick', 'detonate']

function laneOf(kind: StatusKind): keyof typeof LANE_Y {
  return DAMAGE.includes(kind) ? 'damage' : 'changes'
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath()
  ctx.moveTo(x, y - DIAMOND)
  ctx.lineTo(x + DIAMOND, y)
  ctx.lineTo(x, y + DIAMOND)
  ctx.lineTo(x - DIAMOND, y)
  ctx.closePath()
}

function drawMark(ctx: CanvasRenderingContext2D, event: StatusEvent, x: number, mid: number, color: string) {
  const y = mid + LANE_Y[laneOf(event.kind)]
  if (laneOf(event.kind) === 'damage') {
    ctx.fillStyle = alpha(color, 0.6)
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    diamond(ctx, x, y)
    ctx.fill()
    ctx.stroke()
    return
  }
  ctx.beginPath()
  if (event.kind === 'consume') {
    // a consume: a triangle pointing down, hollow like the other stacks taken off
    ctx.moveTo(x - TRIANGLE, y - TRIANGLE + 1)
    ctx.lineTo(x + TRIANGLE, y - TRIANGLE + 1)
    ctx.lineTo(x, y + TRIANGLE)
    ctx.closePath()
  } else {
    ctx.arc(x, y, DOT, 0, Math.PI * 2)
  }
  if (event.kind === 'apply') {
    // at the stack limit no stack came of it: fainter
    ctx.fillStyle = event.wasted === true ? alpha(color, 0.35) : color
    ctx.fill()
    return
  }
  ctx.fillStyle = RING_FILL
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.fill()
  ctx.stroke()
}

/** A status whose timer a time stop held: a line in its color along the row's foot over the stretch. */
function drawPauses({ ctx, view }: Scene, lane: Lane, statuses: SimStatuses) {
  statuses.spans.forEach((span, index) => {
    ctx.fillStyle = alpha(statusColor(statuses, span.status), 0.55)
    for (const [start, end] of span.paused) {
      const x = laneX(view, start)
      ctx.fillRect(
        x,
        lane.y + lane.h - 2 - (index + 1) * PAUSE_H,
        Math.max(1, (end - start) * view.zoom),
        PAUSE_H - 1,
      )
    }
  })
}

export function drawMisc(scene: Scene, lane: Lane) {
  const { ctx, timeline, view } = scene
  const statuses = miscStatuses(timeline)
  const mid = lane.y + lane.h / 2
  drawPauses(scene, lane, statuses)
  drawHeals(scene, lane)
  for (const event of statuses.events) {
    const x = laneX(view, seenAt(event))
    if (x < -NEAR_PX || x > view.width + NEAR_PX) {
      continue
    }
    drawMark(ctx, event, x, mid, statusColor(statuses, event.status))
  }
}

/**
 * v1's MISC hover: the nearest mark within 10px in the lane the pointer is in, and with it every event of that frame
 * (one card for the moment: what was applied, what was taken, what ticked).
 */
export function pickMisc(
  statuses: SimStatuses,
  lane: Lane,
  view: View,
  frame: number,
  y: number,
): { frame: number; events: StatusEvent[] } | null {
  const mid = lane.y + lane.h / 2
  const inLane = (event: StatusEvent) => Math.abs(y - (mid + LANE_Y[laneOf(event.kind)])) <= NEAR_LANE_PX
  const near = statuses.events
    .filter((event) => inLane(event) && Math.abs(seenAt(event) - frame) * view.zoom <= NEAR_PX)
    .toSorted((a, b) => Math.abs(seenAt(a) - frame) - Math.abs(seenAt(b) - frame))[0]
  if (near === undefined) {
    return null
  }
  return {
    frame: seenAt(near),
    events: statuses.events.filter((event) => Math.abs(seenAt(event) - seenAt(near)) < SAME_MOMENT),
  }
}
