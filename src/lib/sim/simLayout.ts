import type { DamageType } from './simDamageTypes'
import { inputKeys, keyLabel } from './simInputKeys'
import type { SimCast, SimGauge, SimSpanRow, SimTimeline } from './simTypes'

export type LaneKind =
  'ruler' | 'field' | 'casts' | 'inputs' | 'misc' | 'enemy' | 'scale' | 'section' | 'span'
/**
 * `empty`: a team slot with no character in it (the timeline always shows all three). A casts lane is its slot's
 * character's (`character`, `color`).
 */
export type Lane = {
  kind: LaneKind
  y: number
  h: number
  label: string
  row?: SimSpanRow
  tone?: string
  empty?: boolean
  character?: number
  color?: string
  /** an inputs lane's key (`simInputKeys`) */
  key?: string
  /** a casts lane of the character's echo body: the casts its echo cast */
  echo?: boolean
}

/**
 * A team slot as the timeline draws it: its character's id, name and color, and its forte gauges (the Shift State
 * card), or null when empty.
 */
export type LaneSlot = {
  id: number
  label: string
  color: string
  forte?: SimGauge[]
  /** what its Stats tab shows of its bonuses */
  element?: number
  damageTypes?: DamageType[]
} | null

export type LaneOptions = {
  scale: boolean
  buffs: boolean
  tags: boolean
  channels: ReadonlySet<number>
  /** the no-swap windows (不能切人) over each character's casts */
  noSwap: boolean
  /** the team's keyboard under the casts, a lane a key: key presses, holds, the input cache and swap presses */
  inputs: boolean
  /** each landing into the roll, a line under the character's casts */
  landRoll: boolean
}

export type View = { zoom: number; scrollX: number; width: number; labelWidth: number }

// v1 timeline.js: RULER_H 18, STRIP_H 16, ROW_H 56, MISC_ROW_H 46
const HEIGHTS: Record<LaneKind, number> = {
  ruler: 18,
  field: 16,
  casts: 56,
  inputs: 28,
  misc: 46,
  enemy: 30,
  scale: 30,
  section: 20,
  span: 14,
}

/** the enemy lane's color (the Off-Tune gauge's) */
const ENEMY_COLOR = '#5eead4'
/** WeaknessBuildUp: the Off-Tune gauge among the enemy's attributes */
const OFF_TUNE = 138

function hasOffTune(timeline: SimTimeline): boolean {
  return (timeline.enemyStats ?? []).some((one) => one.attribute === OFF_TUNE && one.value > 0)
}

// v1 colors.js: MISC_COLOR
const MISC_COLOR = '#9875d4'

export const MIN_LABEL_WIDTH = 68
export const LABEL_PAD = 16

/** A casts lane holds its character's own casts, or its echo body's (`Lane.echo`). */
export function onLane(cast: SimCast, lane: Lane): boolean {
  return cast.character === lane.character && (cast.echo !== undefined) === (lane.echo === true)
}

export function laneX(view: View, frame: number): number {
  return view.labelWidth + frame * view.zoom - view.scrollX
}

export function frameAt(view: View, x: number): number {
  return (x - view.labelWidth + view.scrollX) / view.zoom
}

type Spec = Omit<Lane, 'y' | 'h'>

function spanLanes(title: string, rows: SimSpanRow[], tone: string): Spec[] {
  return rows.length === 0
    ? []
    : [
        { kind: 'section', label: title },
        ...rows.map((row) => ({ kind: 'span' as const, label: row.label, row, tone })),
      ]
}

/** One keyboard for the team: a lane for each key the run used. */
function inputLanes(timeline: SimTimeline): Spec[] {
  const keys = inputKeys(timeline)
  return keys.length === 0
    ? []
    : [
        { kind: 'section', label: 'INPUTS' },
        ...keys.map((key) => ({ kind: 'inputs' as const, label: keyLabel(key), key })),
      ]
}

/**
 * The team's slots top to bottom, in slot order: each a casts lane, shown whether it has cast or not. Under them v1's
 * MISC lane, empty until the engine has what it showed (heals, shields, off-character events).
 */
export function lanes(timeline: SimTimeline, options: LaneOptions, slots: LaneSlot[]): Lane[] {
  const tags = timeline.tags.filter((row) => row.channel !== null && options.channels.has(row.channel))
  const specs: Spec[] = [
    { kind: 'ruler', label: '' },
    { kind: 'field', label: '' },
    ...slots.flatMap((slot): Spec[] =>
      slot === null
        ? [{ kind: 'casts', label: '', empty: true }]
        : [
            { kind: 'casts', label: slot.label.toUpperCase(), character: slot.id, color: slot.color },
            // its echo body's casts, under its own, when it has any
            ...(timeline.casts.some((cast) => cast.character === slot.id && cast.echo !== undefined)
              ? [{ kind: 'casts' as const, label: 'ECHO', character: slot.id, color: slot.color, echo: true }]
              : []),
          ],
    ),
    { kind: 'misc', label: 'MISC', color: MISC_COLOR },
    // the enemy's Off-Tune gauge, once the run has one
    ...(hasOffTune(timeline) ? [{ kind: 'enemy' as const, label: 'OFF-TUNE', color: ENEMY_COLOR }] : []),
    ...(options.inputs ? inputLanes(timeline) : []),
    ...(options.scale ? [{ kind: 'scale' as const, label: 'TIME SCALE' }] : []),
    ...(options.buffs ? spanLanes('BUFFS', timeline.buffs, 'buff') : []),
    ...(options.tags ? spanLanes('TAGS', tags, 'tag') : []),
  ]
  let y = 0
  return specs.map((spec) => {
    const lane: Lane = { ...spec, y, h: HEIGHTS[spec.kind] }
    y += lane.h
    return lane
  })
}

// v1 timeline.js: PAD_BOT 8 under the last row
const PAD_BOTTOM = 8

export function lanesHeight(list: Lane[]): number {
  const last = list.at(-1)
  return last === undefined ? 0 : last.y + last.h + PAD_BOTTOM
}
