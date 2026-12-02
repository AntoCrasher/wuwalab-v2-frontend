import { useEffect } from 'react'
import { rowIdOf } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import type { Member } from './simTeam'

const KEYWORDS = ['Jump', 'Dash', 'Dodge', 'Swap In']

/**
 * A link from before rows held ids names its abilities: once the members' lists are here, each such row takes the id
 * of the ability of that full name (one its member does not have stays as it is: a row error).
 */
export function useRowIds(rows: SimRow[], team: Member[], setRows: (rows: SimRow[]) => void) {
  useEffect(() => {
    const named = (row: SimRow) => typeof row.ability === 'string' && !KEYWORDS.includes(row.ability)
    if (team.length === 0 || !rows.some(named)) {
      return
    }
    const next = rows.map((row) => {
      const names = team.find((member) => member.id === row.character)?.names ?? []
      return named(row) ? { ...row, ability: rowIdOf(names, row.ability) } : row
    })
    if (next.some((row, at) => row.ability !== rows[at]?.ability)) {
      setRows(next)
    }
  }, [rows, team, setRows])
}
