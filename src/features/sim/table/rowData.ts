import { withinCount } from './countShown'
import { offTuneAt } from '@/lib/sim/simEnemy'
import { outroReadyAt, resourcesAt as resourcesAtFrame } from '@/lib/sim/simResources'
import { rowFull } from '@/lib/sim/rowNames'
import { startOfRow } from '@/lib/sim/simLoop'
import { forteAt, type GaugeValue } from '@/lib/sim/simForte'
import type { SimCast, SimHit, SimRow, SimTimeline, SimWarning, RowMove, RowDodge } from '@/lib/sim/simTypes'
import {
  cancelOf,
  castsOfRow,
  echoCutOf,
  errorsOfRow,
  unknownOfRow,
  hitsOfRow,
  jumpAsAt,
  subRowsOf,
  swapOf,
  warningsOfRow,
  type SubRow,
} from '../simFormat'
import { memberOf, type Member } from '../simTeam'
import { hitOwner } from '@/lib/sim/hitDamage'
import type { Cut } from './frameTips'
import type { RowStatus } from './RowStatuses'
import { SWAP_IN } from './rowEdits'
import { arrivedAt, nextAfter, swapHostOf } from './swapHost'

/**
 * What one row shows of the run. Rows take this, never the run itself: React's dev build compares every changed prop
 * in depth, and the whole run handed to each row froze the page for seconds after a run.
 */
export type RowData = {
  member: Member
  /** where the row starts: its cast's start, or with no cast its input; null: it did not play */
  at: number | null
  casts: SimCast[]
  hits: SimHit[]
  /** each with whose hits they are (`member`): a response under another character's row is its owner's */
  subs: (SubRow & { member: Member })[]
  errors: string[]
  /** the enemy's Off-Tune gauge at the row's cast and its max; null with no cast */
  offTune: { value: number; max: number } | null
  /** v1's dark row: its cast starts while its character holds a buff of its second form */
  dark: boolean
  /** the name of the skill the row holds that its member does not have (its error names it); null: none */
  unknown: string | null
  warnings: SimWarning[]
  /** what the row's jump became when it did not play (`jumpAsAt`) */
  jumpAs: 'rcc' | 'jcc' | null
  /** the enemy's status events of the row: what it applied or took, and the ticks that landed during it */
  statuses: RowStatus[]
  swap: Cut
  /** the swap frame the SwapF cell shows: the row's own, or the one of the skill a summon echo's Q plays beside */
  swapFrame: number | null
  cancel: Cut
  echoCut: Cut | null
  cancelOptions: string[]
  /** by cancel type (`none`: no cancel): the frame of the row the next one starts on by default */
  cancelFrames: Record<string, number>
  /** a row pressed by the player after its swap: the frames after the swap it started on, and the default; else null */
  afterSwap: { frames: number | null; default: number } | null
  /** a Hold row whose release a pressed row follows: the frames after the release that row started on, and the default */
  afterRelease: { frames: number | null; default: number } | null
  /** a Dodge row: the frame of its dash the perfect dodge took over on, the default and the frames the dash allows */
  dodge: RowDodge | null
  /** the Dash or Jump the row's cancel type inserts, as the run played it; null: none */
  move: RowMove | null
  /** the variants of its ability the row can pick here */
  variantOptions: string[]
  /**
   * Energy and Concerto (hundredths) at the row's cast, what the cast itself gives or spends on that frame included
   * (a Liberation's Concerto, an Outro's spent bar), as v1 shows them; null with no cast. Before, it was the value
   * just before the cast's end: a skill an Outro cut read 0, the Outro itself 100.
   */
  resources: [number, number, number] | null
  forte: GaugeValue[] | null
}

/** A row for a character that is not on the team: shown by its id, uncolored, with nothing to pick. */
function missing(id: number): Member {
  return {
    id,
    position: id,
    label: String(id),
    short: String(id),
    color: '#8c8f99',
    icon: null,
    echoAt: 0,
    formBuffs: [],
    summonRow: null,
    ownEchoRow: null,
    element: 0,
    weaponType: 0,
    names: [],
    forte: [],
    tree: { skills: [], stats: { outer: '', inner: '' }, inherents: [] },
    damageTypes: [],
    modes: [],
    autoSequence: 0,
    support: false,
    erScaler: false,
    defaultWeapon: 0,
    signatureWeapon: null,
  }
}

/** The row's forte gauges just before its cast ends (what the next row's cast does at that frame is not counted). */
function forteOfRow(
  timeline: SimTimeline | null,
  member: Member,
  casts: SimCast[],
  at: number | undefined,
): GaugeValue[] | null {
  // a row with no cast: the gauges where its input went in
  const end = casts.at(-1)?.end ?? (at === undefined ? undefined : at + 1e-3)
  if (timeline === null || end === undefined || member.forte.length === 0) {
    return null
  }
  return forteAt(timeline, member.id, member.forte, end - 1e-3)
}

function resourcesAt(
  timeline: SimTimeline | null,
  character: number,
  start: number | undefined,
): [number, number, number] | null {
  if (timeline === null || start === undefined) {
    return null
  }
  const held = resourcesAtFrame(timeline, character, start)
  // the third: 1 while the character's Outro is ready at the cast
  return [held.energy, held.concerto, outroReadyAt(timeline, character, start) ? 1 : 0]
}

/** The row's status events: each tick with its damage's hit, each with the row's cast and the character behind it. */
function statusesOfRow(timeline: SimTimeline | null, row: number, team: Member[]): RowStatus[] {
  const source = timeline?.casts.find((cast) => cast.row === row)?.name ?? ''
  return (timeline?.statuses?.events ?? [])
    .filter((event) => event.row === row)
    .map((event) => {
      const member = event.by === null ? undefined : memberOf(team, event.by)
      return {
        event,
        hit: event.hit === null ? null : (timeline?.hits[event.hit] ?? null),
        source,
        by: member === undefined || member === null ? null : { label: member.label, color: member.color },
      }
    })
}

/** Whether the member holds one of its second form's buffs at that frame (the run's buff spans). */
function inForm(timeline: SimTimeline | null, member: Member, at: number | undefined): boolean {
  if (timeline === null || at === undefined || member.formBuffs.length === 0) {
    return false
  }
  const keys = new Set(member.formBuffs.map((buff) => `${member.id}:${buff}`))
  return timeline.buffs.some(
    (row) => keys.has(row.key) && row.spans.some(([start, end]) => start <= at && at < end),
  )
}

/** A row with no cast that the next row swaps away from (an Outro that plays no animation): the swap's time. */
function swapOutOf(timeline: SimTimeline | null, rows: SimRow[], index: number): number | undefined {
  const character = rows[index]?.character
  return timeline?.swaps.find((swap) => swap.row === index + 1 && swap.from === character)?.at
}

const NO_FRAMES: Record<string, number> = {}

export function rowDataAt(
  rows: SimRow[],
  index: number,
  team: Member[],
  timeline: SimTimeline | null,
): RowData {
  const character = rows[index]?.character ?? 0
  const member = memberOf(team, character) ?? missing(character)
  const casts = castsOfRow(timeline, index)
  const at = startOfRow(timeline, index) ?? swapOutOf(timeline, rows, index)
  const host = swapHostOf(rows, index, team)
  const arrived = arrivedAt(rows, index, team, timeline)
  const summonIn = arrived !== undefined && rows[index]?.ability !== SWAP_IN
  const fullOf = (row: SimRow) => rowFull(memberOf(team, row.character)?.names ?? [], row.ability)
  return {
    member,
    at: at ?? null,
    casts,
    hits: hitsOfRow(timeline, index),
    subs: subRowsOf(timeline, index).map((sub) => ({
      ...sub,
      member: memberOf(team, sub.hits[0] === undefined ? character : hitOwner(sub.hits[0])) ?? member,
    })),
    errors: errorsOfRow(timeline, index),
    offTune: timeline === null || at === undefined ? null : offTuneAt(timeline.enemyStats, at),
    dark: inForm(timeline, member, at),
    warnings: warningsOfRow(timeline, index),
    jumpAs: jumpAsAt(timeline, index),
    statuses: statusesOfRow(timeline, index, team),
    swap: swapOf(rows, index, timeline, fullOf, { host, arrived }),
    unknown: unknownOfRow(timeline, index),
    swapFrame: rows[host]?.swapFrame ?? null,
    cancel: cancelOf(rows, index, timeline, fullOf, nextAfter(rows, index, team)),
    echoCut: host !== index || summonIn ? echoCutOf(index, host, timeline, arrived) : null,
    cancelOptions: timeline?.cancels?.[index] ?? [],
    cancelFrames: timeline?.cancelFrames?.[index] ?? NO_FRAMES,
    variantOptions: withinCount(timeline?.variants?.[index] ?? [], casts),
    afterSwap: timeline?.afterSwaps?.[index] ?? null,
    afterRelease: timeline?.afterReleases?.[index] ?? null,
    dodge: timeline?.dodges?.[index] ?? null,
    move: timeline?.moves?.[index] ?? null,
    resources: resourcesAt(timeline, member.id, at),
    forte: forteOfRow(timeline, member, casts, at),
  }
}

/**
 * Every row's part of the run, worked out once per run and set of rows. A row with no skill yet is not played: the
 * run is of the rows without it (`useSim`), so it shows nothing and the rows under it keep their own.
 */
export function rowDataOf(rows: SimRow[], team: Member[], timeline: SimTimeline | null): RowData[] {
  if (rows.every((row) => row.ability !== null)) {
    return rows.map((_, index) => rowDataAt(rows, index, team, timeline))
  }
  const played = rows.filter((row) => row.ability !== null)
  let at = 0
  return rows.map((row, index) =>
    row.ability === null ? rowDataAt(rows, index, team, null) : rowDataAt(played, at++, team, timeline),
  )
}

function sameList<T>(a: readonly T[], b: readonly T[], same: (x: T, y: T) => boolean = Object.is): boolean {
  return a.length === b.length && a.every((one, at) => same(one, b[at] as T))
}

function sameCut(a: Cut | null, b: Cut | null): boolean {
  return (
    a === b ||
    (a?.shown === b?.shown &&
      a?.actual === b?.actual &&
      a?.missed === b?.missed &&
      a?.next === b?.next &&
      a?.pending === b?.pending &&
      a?.moot === b?.moot)
  )
}

export function sameRow(a: SimRow, b: SimRow): boolean {
  return (
    a.character === b.character &&
    a.ability === b.ability &&
    a.swapFrame === b.swapFrame &&
    a.cancelFrame === b.cancelFrame &&
    a.cancelType === b.cancelType &&
    (a.variant ?? null) === (b.variant ?? null) &&
    (a.afterSwap ?? null) === (b.afterSwap ?? null) &&
    (a.afterRelease ?? null) === (b.afterRelease ?? null) &&
    (a.dodgeAt ?? null) === (b.dodgeAt ?? null) &&
    (a.moveFrame ?? null) === (b.moveFrame ?? null) &&
    (a.moveType ?? null) === (b.moveType ?? null)
  )
}

function sameFrames(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = Object.keys(a)
  return a === b || (keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]))
}

function sameMove(a: RowMove | null, b: RowMove | null): boolean {
  return (
    a === b ||
    (a !== null &&
      b !== null &&
      a.name === b.name &&
      a.actual === b.actual &&
      sameList(a.cancels, b.cancels) &&
      sameFrames(a.cancelFrames, b.cancelFrames))
  )
}

function sameCuts(a: RowData, b: RowData): boolean {
  return (
    a.swapFrame === b.swapFrame &&
    sameCut(a.swap, b.swap) &&
    sameCut(a.cancel, b.cancel) &&
    (a.echoCut === null) === (b.echoCut === null) &&
    sameCut(a.echoCut, b.echoCut) &&
    sameList(a.cancelOptions, b.cancelOptions) &&
    sameFrames(a.cancelFrames, b.cancelFrames) &&
    sameList(a.variantOptions, b.variantOptions) &&
    a.afterSwap?.frames === b.afterSwap?.frames &&
    a.afterSwap?.default === b.afterSwap?.default &&
    a.afterRelease?.frames === b.afterRelease?.frames &&
    a.afterRelease?.default === b.afterRelease?.default &&
    a.dodge?.frames === b.dodge?.frames &&
    a.dodge?.default === b.dodge?.default &&
    a.dodge?.first === b.dodge?.first &&
    a.dodge?.last === b.dodge?.last &&
    sameMove(a.move, b.move)
  )
}

/**
 * Whether two rows' data show the same: the run's own objects (casts, hits) by identity, what is worked out
 * for the row by value. The data is worked out again for every row on any edit; most rows' comes out the same.
 */
export function sameRowData(a: RowData, b: RowData): boolean {
  return (
    a.member === b.member &&
    a.at === b.at &&
    sameList(a.casts, b.casts) &&
    sameList(a.hits, b.hits) &&
    sameList(
      a.subs,
      b.subs,
      (x, y) => x.label === y.label && x.member === y.member && sameList(x.hits, y.hits),
    ) &&
    sameList(a.errors, b.errors) &&
    a.dark === b.dark &&
    a.jumpAs === b.jumpAs &&
    a.offTune?.value === b.offTune?.value &&
    a.offTune?.max === b.offTune?.max &&
    sameList(a.warnings, b.warnings, (x, y) => x.kind === y.kind && x.message === y.message) &&
    sameList(
      a.statuses,
      b.statuses,
      (x, y) =>
        x.event === y.event && x.hit === y.hit && x.source === y.source && x.by?.color === y.by?.color,
    ) &&
    sameCuts(a, b) &&
    (a.resources === null) === (b.resources === null) &&
    sameList(a.resources ?? [], b.resources ?? []) &&
    (a.forte === null) === (b.forte === null) &&
    sameList(a.forte ?? [], b.forte ?? [], (x, y) => x.name === y.name && x.value === y.value)
  )
}
