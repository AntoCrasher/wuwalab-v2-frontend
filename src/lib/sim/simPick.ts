import { dealsDamage, hitOwner } from './hitDamage'
import { INSET, MIN_BAR_PX } from './simDrawBase'
import { pickInput } from './simDrawInputs'
import { pickHeals } from './simDrawHeals'
import { pickMisc } from './simDrawMisc'
import { miscStatuses } from './simEnemyEffects'
import type { SimHeal } from './simHeals'
import type { InputMark } from './simInputKeys'
import { onLane, type Lane, type View } from './simLayout'
import type { StatusEvent } from './simStatuses'
import { pickStop } from './simStops'
import {
  type SimCast,
  type SimHit,
  type SimJccWindow,
  type SimLandRoll,
  type SimScale,
  type SimSpanRow,
  type SimTimeline,
} from './simTypes'

export type Picked =
  | { kind: 'cast'; cast: SimCast }
  | { kind: 'hit'; hits: [SimHit, ...SimHit[]] }
  | { kind: 'scale'; scale: SimScale }
  | { kind: 'span'; row: SimSpanRow; span: [number, number]; frame: number }
  | { kind: 'input'; input: InputMark; by: string | null }
  | { kind: 'roll'; roll: SimLandRoll }
  | { kind: 'jcc'; first: number; last: number; on: boolean; cast: SimCast }
  | { kind: 'status'; frame: number; events: StatusEvent[] }
  | { kind: 'heal'; frame: number; heals: SimHeal[] }

/** The skill whose script cast a row no key starts: the character's cast playing when the row came out. */
function castBy(timeline: SimTimeline, input: InputMark): string | undefined {
  if (input.state !== 'gate' || !('begun' in input) || input.begun !== true) {
    return undefined
  }
  return timeline.casts.findLast(
    (cast) => cast.character === input.character && cast.row !== input.row && cast.start < input.at,
  )?.name
}

const NEAR_PX = 4
const NEAR_HIT_PX = 10

/** The lane at stage y. */
export function laneAt(lanes: Lane[], y: number): Lane | undefined {
  return lanes.find((lane) => y >= lane.y && y < lane.y + lane.h)
}

/** The row whose ability box or hits the pick is on: the one the timeline highlights. */
export function pickedRow(picked: Picked | undefined): number | null {
  if (picked?.kind === 'cast') {
    return picked.cast.row
  }
  if (picked?.kind === 'input') {
    return picked.input.row
  }
  if (picked?.kind === 'status') {
    return picked.events.find((event) => event.row !== null)?.row ?? null
  }
  return picked?.kind === 'hit' ? picked.hits[0].row : null
}

/** The character a pick is of; null: the MISC row's statuses and heals, which name their own. */
export function pickedCharacter(picked: Picked): number | null {
  switch (picked.kind) {
    case 'cast':
    case 'jcc':
      return picked.cast.character
    case 'hit':
      return hitOwner(picked.hits[0])
    case 'input':
      return picked.input.character
    case 'roll':
      return picked.roll.character
    case 'scale':
      return picked.scale.character
    case 'span':
      return picked.row.character
    case 'status':
    case 'heal':
      return null
  }
}

/** A hit's key in the timeline's focus (the hits a hover card counts get a ring). */
export function hitKey(hit: SimHit): string {
  return `${hitOwner(hit)}:${hit.at}:${hit.bullet}:${hit.buff ?? ''}`
}

/** The JCC window under the pointer: the first and the last frame to jump on, and the cast it is in. */
function pickJcc(timeline: SimTimeline, lane: Lane, frame: number, near: number): Picked | null {
  const on = (one: SimJccWindow) =>
    one.character === lane.character && frame >= one.start - near && frame <= one.end + near
  const window = (timeline.jccWindows ?? []).find(on)
  const cast = timeline.casts.find(
    (one) =>
      onLane(one, lane) && one.row === window?.row && one.start <= window.start && window.start <= one.end,
  )
  if (window === undefined || cast === undefined) {
    return null
  }
  return { kind: 'jcc', first: window.start, last: window.end - 60 / timeline.fps, on: window.on, cast }
}

/**
 * v1's hit hover (HIT_PX): the lane's hits within 10px of the pointer, a 0% (Toughness only) hit left out, else the
 * ability box under the cursor; only while the pointer is between the box's top and bottom.
 */
function pickCast(timeline: SimTimeline, lane: Lane, view: View, frame: number, y: number): Picked | null {
  if (lane.empty !== true && y >= lane.y + lane.h - INSET) {
    const near = NEAR_PX / view.zoom
    const roll = (timeline.landRolls ?? []).find(
      (one) => one.character === lane.character && frame >= one.landed - near && frame <= one.end + near,
    )
    return roll === undefined ? pickJcc(timeline, lane, frame, near) : { kind: 'roll', roll }
  }
  if (lane.empty === true || y < lane.y + INSET) {
    return null
  }
  const hits = timeline.hits.filter(
    (hit) =>
      lane.echo !== true &&
      hitOwner(hit) === lane.character &&
      dealsDamage(hit) &&
      hit.status === undefined &&
      Math.abs(hit.at - frame) * view.zoom <= NEAR_HIT_PX,
  )
  const [first, ...rest] = hits
  if (first !== undefined) {
    return { kind: 'hit', hits: [first, ...rest] }
  }
  const cast = timeline.casts.find(
    (one) =>
      onLane(one, lane) &&
      frame >= one.start &&
      frame < Math.max(one.end, one.start + MIN_BAR_PX / view.zoom),
  )
  return cast === undefined ? null : { kind: 'cast', cast }
}

/** What is under the pointer: `frame` is the cursor's (snapped to an engine frame), y the pointer's height. */
export function pick(
  timeline: SimTimeline,
  lanes: Lane[],
  view: View,
  frame: number,
  y: number,
): Picked | null {
  const lane = laneAt(lanes, y)
  if (lane === undefined) {
    return null
  }
  if (lane.kind === 'misc') {
    const heal = pickHeals(timeline.heals ?? [], lane, view, frame, y)
    if (heal !== null) {
      return { kind: 'heal', ...heal }
    }
    const status = pickMisc(miscStatuses(timeline), lane, view, frame, y)
    return status === null ? null : { kind: 'status', ...status }
  }
  if (lane.kind === 'casts') {
    return pickCast(timeline, lane, view, frame, y)
  }
  if (lane.kind === 'ruler') {
    return pickStop(timeline, lane, view, frame, y)
  }
  if (lane.kind === 'inputs') {
    const input = pickInput(timeline, lane, view, frame)
    return input === null ? null : { kind: 'input', input, by: castBy(timeline, input) ?? null }
  }
  if (lane.kind === 'scale') {
    const scale = timeline.scale.find((one) => frame >= one.start && frame < one.end)
    return scale === undefined ? null : { kind: 'scale', scale }
  }
  const near = NEAR_PX / view.zoom
  const row = lane.row
  const span = row?.spans.find(([start, end]) => frame >= start - near && frame <= end + near)
  return row === undefined || span === undefined ? null : { kind: 'span', row, span, frame }
}
