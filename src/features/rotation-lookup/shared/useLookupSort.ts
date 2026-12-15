import { useMemo } from 'react'
import { useUrlParam } from '@/ui'

type Direction = 'asc' | 'desc'

/** What a column sorts by; an empty value sinks both ways. `first`: the direction its first click gives. */
export type Sorter<Row> = { first: Direction; value: (row: Row) => number | string | null }
export type Sorters<Row> = Record<string, Sorter<Row>>

function compare(a: number | string | null, b: number | string | null, sign: number): number {
  if (a === null || b === null) {
    return a === b ? 0 : a === null ? 1 : -1
  }
  return sign * (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b)))
}

const other = (direction: Direction): Direction => (direction === 'asc' ? 'desc' : 'asc')

/**
 * The table's order, in the address (?sort=damage.desc); none: `start`, a column this tab lacks: by id. A column's
 * first click gives its first direction, the second the other, the third goes back to the start.
 */
export function useLookupSort<Row extends { id: number }>(
  rows: Row[],
  sorters: Sorters<Row>,
  start = 'id.asc',
) {
  const [text, setText] = useUrlParam<string>('sort', start)
  const [asked = '', way] = text.split('.')
  const key = asked in sorters ? asked : 'id'
  const direction: Direction = key === asked && way === 'desc' ? 'desc' : 'asc'
  const sorted = useMemo(() => {
    const value = sorters[key]?.value ?? ((row: Row) => row.id)
    const sign = direction === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => compare(value(a), value(b), sign) || a.id - b.id)
  }, [rows, sorters, key, direction])

  const click = (next: string) => {
    const first = sorters[next]?.first ?? 'asc'
    if (next !== key) {
      setText(`${next}.${first}`)
    } else {
      setText(direction === first ? `${next}.${other(first)}` : start)
    }
  }
  return { sorted, key, direction, click }
}

export type LookupSort = Pick<ReturnType<typeof useLookupSort>, 'key' | 'direction' | 'click'>
