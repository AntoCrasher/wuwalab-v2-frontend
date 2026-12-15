import type { Loop } from '@/lib/sim/simLoop'
import type { SimRow } from '@/lib/sim/simTypes'

export type Marker = 'start' | 'end'

/** The rows with their loop markers. */
export type Sheet = { rows: SimRow[]; loop: Loop }

export type Span = { start: number; end: number }

/**
 * The table's lines as v1 lists them: the rows with the two markers among them. A gap is a place before one of these
 * lines, so it says which side of a marker a row lands on.
 */
type Item = SimRow | Marker

const isRow = (item: Item): item is SimRow => typeof item !== 'string'

function itemsOf({ rows, loop }: Sheet): Item[] {
  const items: Item[] = []
  for (let at = 0; at <= rows.length; at++) {
    if (loop.start === at) {
      items.push('start')
    }
    if (loop.end === at) {
      items.push('end')
    }
    const row = rows[at]
    if (row !== undefined) {
      items.push(row)
    }
  }
  return items
}

function sheetOf(items: Item[]): Sheet {
  const above = (marker: Marker) => items.slice(0, items.indexOf(marker)).filter(isRow).length
  return {
    rows: items.filter(isRow),
    loop: { start: above('start'), end: above('end') },
  }
}

/** A row of the character with nothing picked. */
export const blank = (character: number): SimRow => ({
  character,
  ability: null,
  swapFrame: null,
  cancelFrame: null,
  cancelType: null,
})

/** The row's line; the trailing empty row's (index `rows.length`) is after every other. */
export const lineOfRow = (index: number, { start, end }: Loop): number =>
  index + (start <= index ? 1 : 0) + (end <= index ? 1 : 0)

/** The marker's line. */
export const lineOfMarker = (marker: Marker, { start, end }: Loop): number =>
  marker === 'start' ? start + (end < start ? 1 : 0) : end + (start <= end ? 1 : 0)

/** The rows put in at the gap, and the first one's index. */
export function inserted(sheet: Sheet, gap: number, rows: SimRow[]): { sheet: Sheet; at: number } {
  const items = itemsOf(sheet)
  const before = items.slice(0, gap)
  return {
    sheet: sheetOf([...before, ...rows, ...items.slice(gap)]),
    at: before.filter(isRow).length,
  }
}

/** The sheet without the rows `start` to `end`; a marker between them stays between what is left. */
export function removed({ rows, loop }: Sheet, { start, end }: Span): Sheet {
  const count = end - start + 1
  const kept = (marker: number) => (marker <= start ? marker : Math.max(start, marker - count))
  return {
    rows: rows.filter((_, index) => index < start || index > end),
    loop: { start: kept(loop.start), end: kept(loop.end) },
  }
}

/** The marker put at the gap. */
export function movedMarker(sheet: Sheet, marker: Marker, gap: number): Sheet {
  const items = itemsOf(sheet)
  const rest = (part: Item[]) => part.filter((item) => item !== marker)
  return sheetOf([...rest(items.slice(0, gap)), marker, ...rest(items.slice(gap))])
}

/**
 * The rows of `block` moved to the gap. A block that reaches the trailing empty row (v1: the empty row dragged up) takes
 * a new empty row with it; left at the bottom it is the trailing row again, so nothing is added.
 */
export function movedRows(sheet: Sheet, block: Span, gap: number): { sheet: Sheet; at: number } {
  const given = itemsOf(sheet)
  const spare: SimRow | null =
    block.end >= sheet.rows.length ? blank(sheet.rows.at(-1)?.character ?? 0) : null
  const items = spare === null ? given : [...given, spare]
  const taken = new Set<number>()
  for (let row = block.start; row <= block.end; row++) {
    taken.add(lineOfRow(row, sheet.loop))
  }
  const left = items.filter((_, line) => line < gap && !taken.has(line))
  const right = items.filter((_, line) => line >= gap && !taken.has(line))
  const next = [...left, ...items.filter((_, line) => taken.has(line)), ...right]
  return {
    sheet: sheetOf(spare !== null && next.at(-1) === spare ? next.slice(0, -1) : next),
    at: left.filter(isRow).length,
  }
}
