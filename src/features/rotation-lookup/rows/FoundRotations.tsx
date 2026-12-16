import { useMemo } from 'react'
import { EmptyNote, proportional, type TableColumn } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import type { Cast } from '../shared/cast'
import { LookupBar } from '../shared/LookupBar'
import { LookupFilters } from '../shared/LookupFilters'
import { LookupTable } from '../shared/LookupTable'
import { rowColumns } from '../shared/rowColumns'
import { teamSorters } from '../shared/teamColumns'
import { useLookupFilters } from '../shared/useLookupFilters'
import { useLookupSort, type Sorters } from '../shared/useLookupSort'
import { useOpenRow } from '../shared/useOpenRow'
import { MatchCell } from './MatchCell'
import { MatchDialog } from './MatchDialog'
import type { LookupMatch } from './rowSearch'

type Found = LookupRow & { match: LookupMatch }

const countOf = ({ match: { current, published } }: Found) => Math.max(current.length, published?.length ?? 0)

const foundColumns = (cast: Cast, onOpen: (id: number) => void): TableColumn<Found>[] => [
  ...rowColumns<Found>(cast, onOpen),
  {
    key: 'matches',
    header: 'Rows',
    sortable: true,
    width: proportional(1, { minWidth: 260 }),
    renderCell: (row) => <MatchCell match={row.match} />,
  },
]

type Props = { rows: LookupRow[]; cast: Cast; matches: LookupMatch[]; reload: () => void }

/** The rotations that hold the steps, under the page's filters. */
export function FoundRotations({ rows, cast, matches, reload }: Props) {
  const byId = useMemo(() => new Map(matches.map((match) => [match.id, match])), [matches])
  const holding = useMemo(() => rows.filter((row) => byId.has(row.id)), [rows, byId])
  const filters = useLookupFilters(holding, cast)
  const found = useMemo(
    () =>
      filters.shown.flatMap((row): Found[] => {
        const match = byId.get(row.id)
        return match === undefined ? [] : [{ ...row, match }]
      }),
    [filters.shown, byId],
  )
  const sorters = useMemo(
    (): Sorters<Found> => ({ ...teamSorters(cast), matches: { first: 'desc', value: countOf } }),
    [cast],
  )
  const { row: open, ...opened } = useOpenRow(found)
  const { sorted, ...sort } = useLookupSort(found, sorters)
  if (holding.length === 0) {
    return <EmptyNote>No rotation holds that.</EmptyNote>
  }
  const total = sorted.reduce((sum, row) => sum + countOf(row), 0)
  return (
    <>
      <LookupFilters filters={filters} />
      <LookupBar filters={filters} onReload={reload} shown={sorted.length} matches={total} />
      <LookupTable rows={sorted} columns={foundColumns(cast, opened.open)} sort={sort} onOpen={opened.open} />
      {open !== undefined && <MatchDialog row={open} match={open.match} cast={cast} onClose={opened.close} />}
    </>
  )
}
