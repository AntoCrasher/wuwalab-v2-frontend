import { rowLabel } from '@/lib/sim/rowNames'
import type { Loop } from '@/lib/sim/simLoop'
import type { SimRow } from '@/lib/sim/simTypes'
import type { RowData } from '../table/rowData'

/** A row the table shows: `look` for one a search kept; `skipped`: the rows hidden right before it. */
export type ShownRow = {
  row: SimRow
  index: number
  data: RowData
  look: 'hit' | 'context' | null
  skipped: number
}

/** Rows kept either side of a search's hit, so it reads in its sequence (v1's SEARCH_CONTEXT). */
const CONTEXT = 1

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

/** Every word anywhere in the row's ability or character: names carry punctuation nobody retypes. */
function matches({ row, data }: Pick<ShownRow, 'row' | 'data'>, words: string[]): boolean {
  const { names, label } = data.member
  const text = `${rowLabel(names, row.ability, data.unknown ?? undefined)} ${label}`.toLowerCase()
  return words.every((word) => text.includes(word))
}

/** v1's RotTable: the whole rotation or only `part` of it, and of that a search's hits with the rows around them. */
export function shownRows(rows: SimRow[], data: RowData[], part: Loop | null, query: string): ShownRow[] {
  const all = rows.flatMap((row, index) => {
    const own = data[index]
    const isIn = part === null || (index >= part.start && index < part.end)
    return own === undefined || !isIn ? [] : [{ row, index, data: own }]
  })
  const words = wordsOf(query)
  if (words.length === 0) {
    return all.map((one) => ({ ...one, look: null, skipped: 0 }))
  }
  const hits = all.map((one) => matches(one, words))
  const kept = all.flatMap((one, at) =>
    hits.slice(Math.max(0, at - CONTEXT), at + CONTEXT + 1).includes(true)
      ? [{ ...one, at, look: hits[at] === true ? ('hit' as const) : ('context' as const) }]
      : [],
  )
  return kept.map(({ at, ...one }, nth) => {
    const before = kept[nth - 1]
    return { ...one, skipped: before === undefined ? 0 : at - before.at - 1 }
  })
}
