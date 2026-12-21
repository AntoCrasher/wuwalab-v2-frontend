import { startOfRow } from '@/lib/sim/simLoop'
import { decodeAbility } from '@/lib/sim/rowNames'
import type { SimCast, SimHit, SimRow, SimTimeline, SimWarning } from '@/lib/sim/simTypes'

export type SubRow = { label: string; hits: SimHit[] }

const VARIANTS = ['spread', 'snip']

/** The row's `;afterSwap;moveFrame;moveType;recorded;afterRelease;dodgeAt` tail, cut after its last set part. */
function extrasOf(row: SimRow): string {
  const parts = [row.afterSwap, row.moveFrame, row.moveType, row.recorded, row.afterRelease, row.dodgeAt].map(
    (one) => ((one ?? null) === null ? '' : String(one)),
  )
  const last = parts.findLastIndex((one) => one !== '')
  return last < 0 ? '' : `;${parts.slice(0, last + 1).join(';')}`
}

/** `character~ability>swap<cancel*type^variant;afterSwap;moveFrame;moveType;recorded;afterRelease;dodgeAt` per row (the ability's id, or Jump / Dash / Dodge), `|` between rows (each part only when set). */
export function encodeRows(rows: SimRow[]): string {
  return rows
    .map((row) => {
      const swap = row.swapFrame === null ? '' : `>${row.swapFrame}`
      const cancel = row.cancelFrame === null ? '' : `<${row.cancelFrame}`
      const type = row.cancelType === null ? '' : `*${row.cancelType}`
      const variant = (row.variant ?? null) === null ? '' : `^${row.variant}`
      const after = extrasOf(row)
      return `${row.character}~${row.ability ?? ''}${swap}${cancel}${type}${variant}${after}`
    })
    .join('|')
}

/**
 * `fallback`: the character of rows written before rows carried one (the old `c` parameter). Links from the auto
 * swap-in rows lose their `!swapIn`, and their rows that were only a swap go. A row with its character and no skill
 * yet (`1506~`, an inserted row) stays.
 */
export function decodeRows(text: string, fallback: number): SimRow[] {
  if (text === '') {
    return []
  }
  const rows = text.split('|').flatMap((part) => {
    const marked = /^(\d+)~(.*)$/.exec(part)
    const [whole = '', after, moveFrame, moveType, recorded, release, dodge] = (
      (marked?.[2] ?? part).split('!')[0] ?? ''
    ).split(';')
    const [rest = '', variant] = whole.split('^')
    const [tail = '', type] = rest.split('*')
    const [front = '', cancel] = tail.split('<')
    const [body = '', swap] = front.split('>')
    // an old link's `@frame` (the removed Not before) is dropped
    const name = body.split('@')[0] ?? ''
    const character = marked?.[1] === undefined ? fallback : Number(marked[1])
    if (name === '' && (marked === null || part.includes('!'))) {
      return []
    }
    return [
      {
        character,
        // a link from before ids names it: kept as text until the member's list turns it into an id (`rowIdOf`)
        ability: decodeAbility(name),
        swapFrame: swap === undefined ? null : Number(swap),
        cancelFrame: cancel === undefined ? null : Number(cancel),
        // a link from when the variants were cancel types names one there
        cancelType: type === undefined || type === '' || VARIANTS.includes(type) ? null : type,
        variant: variant ?? (type !== undefined && VARIANTS.includes(type) ? type : null),
        afterSwap: after === undefined || after === '' ? null : Number(after),
        moveFrame: moveFrame === undefined || moveFrame === '' ? null : Number(moveFrame),
        moveType: moveType === undefined || moveType === '' ? null : moveType,
        recorded: recorded === undefined || recorded === '' ? null : Number(recorded),
        afterRelease: release === undefined || release === '' ? null : Number(release),
        dodgeAt: dodge === undefined || dodge === '' ? null : Number(dodge),
      },
    ]
  })
  return rows
}

export function castsOfRow(timeline: SimTimeline | null, row: number): SimCast[] {
  return timeline === null ? [] : timeline.casts.filter((cast) => cast.row === row)
}

/** The row's own hits: not the ones under its sub-rows. */
export function hitsOfRow(timeline: SimTimeline | null, row: number): SimHit[] {
  // a status's tick is not the row's own damage: it is listed under the row (`RowStatuses`)
  return timeline === null
    ? []
    : timeline.hits.filter((hit) => hit.row === row && hit.sub === null && hit.status === undefined)
}

/** a row's full name (`rowFull`): what an Outro is told by */
export type FullOf = (row: SimRow) => string

const isOutro = (fullOf: FullOf, row: SimRow | undefined): boolean =>
  row !== undefined && fullOf(row).startsWith('Outro')

/**
 * The row's swap cell: shown when the next row swaps out of it (another character's, or this character's Outro), not
 * on an Outro; the frame the run swapped on, from the start of the row that holds its swap frame (`host`: the row
 * itself, or for a summon echo's Q the skill it plays beside; an Outro swap: the Outro's start). `arrived`: the swap in
 * of a row that only comes on field (a Swap In, a summon echo with no skill before it), which it counts from instead.
 */
export function swapOf(
  rows: SimRow[],
  index: number,
  timeline: SimTimeline | null,
  fullOf: FullOf,
  from: { host?: number; arrived?: number | undefined } = {},
): { shown: boolean; actual: number | null } {
  const { host = index, arrived } = from
  const row = rows[index]
  const next = rows[index + 1]
  if (row === undefined || next === undefined || isOutro(fullOf, row)) {
    return { shown: false, actual: null }
  }
  const ownOutro = next.character === row.character && isOutro(fullOf, next)
  const start = arrived ?? startOfRow(timeline, host)
  const at = ownOutro
    ? castsOfRow(timeline, index + 1)[0]?.start
    : timeline?.swaps.find((swap) => swap.row === index + 1)?.at
  return {
    shown: ownOutro || next.character !== row.character,
    actual: start === undefined || at === undefined ? null : at - start,
  }
}

/**
 * A summon echo row's cancel cell: the frame its Q was pressed on, from the start of the skill it plays beside
 * (`host`), or from its swap in (`arrived`) when it has none.
 */
export function echoCutOf(
  index: number,
  host: number,
  timeline: SimTimeline | null,
  arrived?: number,
): { shown: boolean; actual: number | null } {
  const start = arrived ?? castsOfRow(timeline, host)[0]?.start
  const at = castsOfRow(timeline, index)[0]?.start
  return { shown: true, actual: start === undefined || at === undefined ? null : at - start }
}

/** cancel types that add a movement after the cut (`CancelType::movement`) */
const MOVEMENT_TYPES = ['dash', 'idash', 'jump', 'ijump']

/**
 * A Hold row (its variant) with no cancel type: its key stays down into the cast, and its cancel frame is how long.
 * With a cancel type the frame is the cut again (a Dash keeps the key down through it, any other lets it go there).
 */
export const isHold = (row: SimRow | undefined): boolean => row?.variant === 'hold' && row.cancelType === null

/** A row's cut as the table shows it; `moot`: the row before its character's Outro, whose cut has no say. */
type RowCut = {
  shown: boolean
  actual: number | null
  missed: boolean
  next?: number | null
  pending?: boolean
  moot?: boolean
}

/**
 * The row's cancel cell: shown when the next row is this character's (not its Outro, which is a swap) or there is
 * none (the last row: its cancel type's Dash / Jump can still take over); the frame the next row started on, from the
 * row's start. `nextAt`: the row that takes over, past the summon echo rows after it (`nextAfter`).
 */
export function cancelOf(
  rows: SimRow[],
  index: number,
  timeline: SimTimeline | null,
  fullOf: FullOf,
  nextAt: number = index + 1,
): RowCut {
  const row = rows[index]
  // a picked cancel cuts into the character's own next row, a swap away and back in between or not
  // (and past its tap rows: they tap into the row's cast, which the cut then ends)
  const tap = (one: SimRow | undefined) => typeof one?.ability === 'string' && one.ability.startsWith('tap:')
  const away = rows[nextAt] !== undefined && (rows[nextAt]?.character !== row?.character || tap(rows[nextAt]))
  // Buffer is about the row's own key, and a Hold row's frame is its key's: no cut into a next row
  const cuts = row !== undefined && row.cancelType !== null && row.cancelType !== 'buffer' && !isHold(row)
  if (away && cuts) {
    const own = rows.findIndex((one, at) => at > index && one.character === row.character && !tap(one))
    nextAt = own === -1 ? rows.length : own
  }
  const next = rows[nextAt]
  if (
    row === undefined ||
    (next !== undefined && (next.character !== row.character || isOutro(fullOf, next)))
  ) {
    const moot = row !== undefined && next?.character === row.character
    return isHold(row) ? holdOf(index, timeline) : { shown: false, actual: null, missed: false, moot }
  }
  const special = isHold(row) ? holdOf(index, timeline) : rollCutOf(row, index, timeline)
  if (special !== null) {
    return special
  }
  const casts = castsOfRow(timeline, index)
  const start = casts[0]?.start
  // a Dash / Jump type adds that movement under the same row: it is what takes over from the row's ability
  const movement = row.cancelType !== null && MOVEMENT_TYPES.includes(row.cancelType)
  const own = movement ? casts.slice(0, -1) : casts
  const cut = own.at(-1)
  const at = movement
    ? casts.at(-1)?.start
    : next === undefined
      ? undefined
      : castsOfRow(timeline, nextAt)[0]?.start
  // a cancel is a take-over before total frames; at or past them the cast just played to the next attack
  // (a held row plays on past its total frames while the key is down: any take-over of it is the cut)
  const cancelled =
    start !== undefined &&
    cut !== undefined &&
    at !== undefined &&
    (row.variant === 'hold' || at < totalOf(cut) - 1e-6)
  return {
    shown: true,
    actual: cancelled ? at - start : null,
    missed: !cancelled && row.cancelFrame !== null && at !== undefined,
    // where the next row started, cancel or not (a Swap In row has no cast: from its swap)
    next: at === undefined ? null : at - (start ?? startOfRow(timeline, index) ?? at),
    // the last row's cut: kept for the row a later pick puts after it
    pending: !movement && next === undefined,
  }
}

/** Whether the land roll swallowed the row's jump: the press ended the skill and no jump played. */
const landRolledAt = (timeline: SimTimeline | null, index: number): boolean =>
  timeline?.warnings?.some((warning) => warning.row === index && warning.kind === 'swallowed') ?? false

/** What a row's jump became when it did not play: RCC (the land roll), JCC (the next attack); null: it played. */
export function jumpAsAt(timeline: SimTimeline | null, index: number): 'rcc' | 'jcc' | null {
  if (landRolledAt(timeline, index)) {
    return 'rcc'
  }
  return timeline?.jccs?.includes(index) === true ? 'jcc' : null
}

/** A row whose jump cancel the land roll swallowed: cut where the press ended its cast; null: any other row. */
function rollCutOf(row: SimRow, index: number, timeline: SimTimeline | null) {
  const cast = castsOfRow(timeline, index).at(-1)
  if (cast === undefined || row.cancelType === null || !landRolledAt(timeline, index)) {
    return null
  }
  const at = cast.end - cast.start
  return { shown: true, actual: at, missed: false, next: at }
}

/**
 * A Hold row's cell: the frames its key stayed down into the cast (`SimInput.held`), rounded up to the run's
 * step: the first typed hold that changes nothing. Typing one step less lets the key go before the hold's end.
 */
function holdOf(
  index: number,
  timeline: SimTimeline | null,
): { shown: boolean; actual: number | null; missed: boolean } {
  // the row's last: a key held on through a swap back comes up a second time, where the hold really ends
  const held = timeline?.inputs
    ?.filter((input) => input.row === index && input.held !== undefined)
    .at(-1)?.held
  // one engine step: half a frame at 120 fps, so a typed 68.5 shows as 68.5
  const step = 60 / (timeline?.fps ?? 60)
  return {
    shown: true,
    actual: held === undefined ? null : Math.ceil(Math.round(held * 1000) / 1000 / step) * step,
    missed: false,
  }
}

/**
 * The cast's total frames (v1): where the next attack plays without a cancel, its first chain open, EndSkill or
 * interrupt level 0.
 */
export function totalOf(cast: SimCast): number {
  const free = cast.priority.find(([, level]) => level <= 0)?.[0] ?? Infinity
  return Math.min(cast.chains[0]?.[0] ?? Infinity, cast.endSkill ?? Infinity, free, cast.naturalEnd)
}

/** The row's notes that are not errors (v1's delay bar). */
export function warningsOfRow(timeline: SimTimeline | null, row: number): SimWarning[] {
  // not shown: a `late` note (the row started after the chain window opened), a swallowed jump and a cancel that
  // changes nothing (their chips say so)
  const hidden = ['late', 'swallowed', 'redundant']
  return timeline?.warnings?.filter((warning) => warning.row === row && !hidden.includes(warning.kind)) ?? []
}

/** the name of the skill the row holds that its member does not have, as its error gives it; null: none */
export function unknownOfRow(timeline: SimTimeline | null, row: number): string | null {
  return timeline?.errors.find((error) => error.row === row && error.name !== undefined)?.name ?? null
}

export function errorsOfRow(timeline: SimTimeline | null, row: number): string[] {
  return timeline?.errors.filter((error) => error.row === row).map((error) => error.message) ?? []
}

/** The row's sub-rows, one per side skill it set off, in the order their first hit landed. */
export function subRowsOf(timeline: SimTimeline | null, row: number): SubRow[] {
  const subs = new Map<string, SimHit[]>()
  for (const hit of timeline?.hits ?? []) {
    if (hit.row === row && hit.sub !== null) {
      subs.set(hit.sub, [...(subs.get(hit.sub) ?? []), hit])
    }
  }
  return [...subs].map(([label, hits]) => ({ label, hits }))
}

/** A frame count as the site writes it: always one decimal (16.0), the caller adds the f. */
export function frames(value: number): string {
  return value.toFixed(1)
}

/**
 * A sub-row's name: a side skill's as the run gives it; `buff:<id>` (a buff's own damage, S1's fixed hit) is that
 * buff's catalog name, its id until it has one.
 */
export function subLabel(sub: string, names: Record<string, { name: string }>): string {
  const id = /^buff:(\d+)$/.exec(sub)?.[1]
  return id === undefined ? sub : (names[id]?.name ?? `Buff ${id}`)
}
