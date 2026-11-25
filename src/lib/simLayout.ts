import type { SimSpanRow, SimTimeline } from './simTypes'

export type LaneKind = 'ruler' | 'field' | 'casts' | 'scale' | 'section' | 'span'
/** `empty`: a team slot with no character in it yet (the timeline always shows all three). */
export type Lane = {
  kind: LaneKind
  y: number
  h: number
  label: string
  row?: SimSpanRow
  tone?: string
  empty?: boolean
}

export type LaneOptions = { scale: boolean; buffs: boolean; tags: boolean; channels: ReadonlySet<number> }

export type View = { zoom: number; scrollX: number; width: number; labelWidth: number }

// v1 timeline.js: RULER_H 18, STRIP_H 16, ROW_H 56
const HEIGHTS: Record<LaneKind, number> = {
  ruler: 18,
  field: 16,
  casts: 56,
  scale: 30,
  section: 20,
  span: 14,
}

export const MIN_LABEL_WIDTH = 68
/** A team: the run's character in the first slot, the other two empty until teams run. */
const TEAM_SLOTS = 3
export const LABEL_PAD = 16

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

export function lanes(timeline: SimTimeline, options: LaneOptions, characterLabel: string): Lane[] {
  const tags = timeline.tags.filter((row) => row.channel !== null && options.channels.has(row.channel))
  const specs: Spec[] = [
    { kind: 'ruler', label: '' },
    { kind: 'field', label: '' },
    { kind: 'casts', label: characterLabel.toUpperCase() },
    ...Array.from({ length: TEAM_SLOTS - 1 }, () => ({ kind: 'casts' as const, label: '', empty: true })),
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
