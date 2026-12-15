import { useState } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import { sameRow } from './rowData'

type Kept = { rows: SimRow[]; keys: number[]; next: number }

const sameCast = (a: SimRow, b: SimRow) => a.character === b.character && a.ability === b.ability

/** The rows' keys after a change: the unchanged ends keep theirs, then the rest by the same row, then the same cast. */
export function keptKeys({ rows, keys, next }: Kept, now: SimRow[]): Kept {
  const shorter = Math.min(rows.length, now.length)
  const isSame = (was: number, at: number) => {
    const [a, b] = [rows[was], now[at]]
    return a !== undefined && b !== undefined && sameRow(a, b)
  }
  let top = 0
  while (top < shorter && isSame(top, top)) {
    top++
  }
  let under = 0
  while (under < shorter - top && isSame(rows.length - 1 - under, now.length - 1 - under)) {
    under++
  }
  const free = rows.slice(top, rows.length - under).map((row, at) => ({ row, key: keys[top + at] ?? -1 }))
  const middle = now.slice(top, now.length - under)
  const found = new Map<number, number>()
  for (const matches of [sameRow, sameCast]) {
    middle.forEach((row, at) => {
      const from = found.has(at) ? -1 : free.findIndex((one) => matches(one.row, row))
      const [taken] = from === -1 ? [] : free.splice(from, 1)
      if (taken !== undefined) {
        found.set(at, taken.key)
      }
    })
  }
  let fresh = next
  const between = middle.map((_, at) => found.get(at) ?? fresh++)
  return {
    rows: now,
    keys: [...keys.slice(0, top), ...between, ...keys.slice(rows.length - under)],
    next: fresh,
  }
}

/** A key per row that stays its own as rows come, go and move, so only the rows that changed are built again. */
export function useRowKeys(rows: SimRow[]): number[] {
  const [kept, setKept] = useState<Kept>(() => ({ rows, keys: rows.map((_, at) => at), next: rows.length }))
  if (kept.rows === rows) {
    return kept.keys
  }
  const now = keptKeys(kept, rows)
  setKept(now)
  return now.keys
}
