import type { SimCast, SimRow, SimTimeline } from '@/lib/simTypes'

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

export function hitsOfRow(timeline: SimTimeline | null, row: number): number {
  return timeline === null ? 0 : timeline.hits.filter((hit) => hit.row === row).length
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
