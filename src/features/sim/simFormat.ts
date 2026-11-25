import type { SimCast, SimHit, SimRow, SimTimeline } from '@/lib/simTypes'

export type SubRow = { label: string; hits: SimHit[] }

/** `character~name@frame>swap` per row, `|` between rows (the frame and the swap frame only when set). */
export function encodeRows(rows: SimRow[]): string {
  return rows
    .map((row) => {
      const frame = row.notBefore === null ? '' : `@${row.notBefore}`
      const swap = row.swapFrame === null ? '' : `>${row.swapFrame}`
      return `${row.character}~${row.name}${frame}${swap}`
    })
    .join('|')
}

/**
 * `fallback`: the character of rows written before rows carried one (the old `c` parameter). Links from the auto
 * swap-in rows lose their `!swapIn`, and their rows that were only a swap go.
 */
export function decodeRows(text: string, fallback: number): SimRow[] {
  if (text === '') {
    return []
  }
  const rows = text.split('|').map((part) => {
    const marked = /^(\d+)~(.*)$/.exec(part)
    const [body = '', swap] = ((marked?.[2] ?? part).split('!')[0] ?? '').split('>')
    const [name = '', frame] = body.split('@')
    const character = marked?.[1] === undefined ? fallback : Number(marked[1])
    return {
      character,
      name,
      notBefore: frame === undefined ? null : Number(frame),
      swapFrame: swap === undefined ? null : Number(swap),
    }
  })
  return rows.filter((row) => row.name !== '')
}

export function castsOfRow(timeline: SimTimeline | null, row: number): SimCast[] {
  return timeline === null ? [] : timeline.casts.filter((cast) => cast.row === row)
}

/** The row's own hits: not the ones under its sub-rows. */
export function hitsOfRow(timeline: SimTimeline | null, row: number): SimHit[] {
  return timeline === null ? [] : timeline.hits.filter((hit) => hit.row === row && hit.sub === null)
}

const isOutro = (row: SimRow | undefined): boolean => row?.name.startsWith('Outro') ?? false

/**
 * The row's swap cell: shown when the next row swaps out of it (another character's, or this character's Outro), not
 * on an Outro; the frame the run swapped on, from the row's start (an Outro swap: the Outro's start).
 */
export function swapOf(
  rows: SimRow[],
  index: number,
  timeline: SimTimeline | null,
): { shown: boolean; actual: number | null } {
  const row = rows[index]
  const next = rows[index + 1]
  if (row === undefined || next === undefined || isOutro(row)) {
    return { shown: false, actual: null }
  }
  const ownOutro = next.character === row.character && isOutro(next)
  const start = castsOfRow(timeline, index)[0]?.start
  const at = ownOutro
    ? castsOfRow(timeline, index + 1)[0]?.start
    : timeline?.swaps.find((swap) => swap.row === index + 1)?.at
  return {
    shown: ownOutro || next.character !== row.character,
    actual: start === undefined || at === undefined ? null : at - start,
  }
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

/** Where the row's ability started: the first of its casts. */
export function startOf(casts: SimCast[]): number | null {
  return casts[0]?.start ?? null
}

export function frames(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

const ENDED: Record<string, string> = {
  cut: 'next row',
  natural: 'on its own',
  replaced: 'replaced',
  swap: 'swapped out',
  hidden: 'left field',
  landed: 'landed',
  'run end': 'run end',
}

export function endedText(casts: SimCast[]): string {
  const last = casts.at(-1)
  return last === undefined ? 'not played' : (ENDED[last.ended] ?? last.ended)
}
