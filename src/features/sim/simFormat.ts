import type { SimCast, SimHit, SimRow, SimTimeline } from '@/lib/simTypes'

export type SubRow = { label: string; hits: SimHit[] }

export function encodeRows(rows: SimRow[]): string {
  return rows.map((row) => (row.notBefore === null ? row.name : `${row.name}@${row.notBefore}`)).join('|')
}

export function decodeRows(text: string): SimRow[] {
  return text === ''
    ? []
    : text.split('|').map((part) => {
        const [name = '', frame] = part.split('@')
        return { name, notBefore: frame === undefined ? null : Number(frame) }
      })
}

export function castsOfRow(timeline: SimTimeline | null, row: number): SimCast[] {
  return timeline === null ? [] : timeline.casts.filter((cast) => cast.row === row)
}

/** The row's own hits: not the ones under its sub-rows. */
export function hitsOfRow(timeline: SimTimeline | null, row: number): SimHit[] {
  return timeline === null ? [] : timeline.hits.filter((hit) => hit.row === row && hit.sub === null)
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
  landed: 'landed',
  'run end': 'run end',
}

export function endedText(casts: SimCast[]): string {
  const last = casts.at(-1)
  return last === undefined ? 'not played' : (ENDED[last.ended] ?? last.ended)
}
