import type { Scene } from './simDrawBase'
import { HEAL_COLORS, type SimHeal } from './simHeals'
import { laneX, type Lane, type View } from './simLayout'

/** v1's MISC row (timeline.js MISC_LANE.heal): heals and shields ride the lane over the statuses, 3px dots */
const LANE_Y = -14
const DOT = 3
// v1: MISC_PX 10 sideways, MISC_LANE_PX 7 up and down
const NEAR_PX = 10
const NEAR_LANE_PX = 7
/** under this (60 fps frames) two events are the same moment */
const SAME = 0.01

/** A dot where each heal, shield or HP cost reached the client, in its kind's color; one per moment and kind. */
export function drawHeals({ ctx, timeline, view }: Scene, lane: Lane) {
  const y = lane.y + lane.h / 2 + LANE_Y
  const drawn = new Set<string>()
  for (const heal of timeline.heals ?? []) {
    const key = `${heal.kind}:${heal.seen}`
    const x = laneX(view, heal.seen)
    if (drawn.has(key) || x < -NEAR_PX || x > view.width + NEAR_PX) {
      continue
    }
    drawn.add(key)
    ctx.fillStyle = HEAL_COLORS[heal.kind]
    ctx.beginPath()
    ctx.arc(x, y, DOT, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** v1's MISC hover on the heal lane: the nearest mark within 10px, and with it every heal and shield of that frame. */
export function pickHeals(
  heals: SimHeal[],
  lane: Lane,
  view: View,
  frame: number,
  y: number,
): { frame: number; heals: SimHeal[] } | null {
  if (Math.abs(y - (lane.y + lane.h / 2 + LANE_Y)) > NEAR_LANE_PX) {
    return null
  }
  const near = heals
    .filter((heal) => Math.abs(heal.seen - frame) * view.zoom <= NEAR_PX)
    .toSorted((a, b) => Math.abs(a.seen - frame) - Math.abs(b.seen - frame))[0]
  if (near === undefined) {
    return null
  }
  return { frame: near.seen, heals: heals.filter((heal) => Math.abs(heal.seen - near.seen) < SAME) }
}
