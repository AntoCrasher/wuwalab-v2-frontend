import { useEffect } from 'react'
import { rowIdOf } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import type { Member } from './simTeam'

const KEYWORDS = ['Jump', 'Dash', 'Dodge', 'Swap In']

const named = (row: SimRow) => typeof row.ability === 'string' && !KEYWORDS.includes(row.ability)

/** The rows with every named ability as its member's id for that full name; the same list when none is named. */
export function withRowIds(rows: SimRow[], team: Member[]): SimRow[] {
  if (!rows.some(named)) {
    return rows
  }
  return rows.map((row) => {
    const names = team.find((member) => member.id === row.character)?.names ?? []
    return named(row) ? { ...row, ability: rowIdOf(names, row.ability) } : row
  })
}

/**
 * A link from before rows held ids names its abilities: once the members' lists are here, each such row takes the id
 * of the ability of that full name (one its member does not have stays as it is: a row error).
 */
export function useRowIds(rows: SimRow[], team: Member[], setRows: (rows: SimRow[]) => void) {
  useEffect(() => {
    const next = team.length === 0 ? rows : withRowIds(rows, team)
    if (next.some((row, at) => row.ability !== rows[at]?.ability)) {
      setRows(next)
    }
  }, [rows, team, setRows])
}
