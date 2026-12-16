import { useMemo } from 'react'
import { proportional, useUrlParam, type TableColumn } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { LookupBar } from '../shared/LookupBar'
import { LookupFilters } from '../shared/LookupFilters'
import { LookupTable } from '../shared/LookupTable'
import { rowColumns } from '../shared/rowColumns'
import { teamSorters } from '../shared/teamColumns'
import { useLookupSort } from '../shared/useLookupSort'
import { useOpenRow } from '../shared/useOpenRow'
import type { TabProps } from '../tabProps'
import type { KitLists } from '../useKitLists'
import { LoadoutConditions } from './LoadoutConditions'
import { decodeFilter, encodeFilter, isFiltering, memberMatches } from './loadoutFilter'
import { LoadoutDialog } from './LoadoutDialog'
import { MemberCard } from './MemberCard'

const SLOTS = [0, 1, 2]

/** Every rotation's team as stored, found by any part of a member's setup. */
export function LoadoutTab({ rows, filters, cast, lists, reload }: TabProps & { lists: KitLists }) {
  const [text, setText] = useUrlParam<string>('where', '')
  const filter = useMemo(() => decodeFilter(text), [text])
  const filtering = isFiltering(filter)
  const found = useMemo(
    () =>
      filtering
        ? filters.shown.filter((row) => row.members.some((member) => memberMatches(member, filter)))
        : filters.shown,
    [filters.shown, filter, filtering],
  )
  const sorters = useMemo(() => teamSorters(cast), [cast])
  const { sorted, ...sort } = useLookupSort(found, sorters)
  const opened = useOpenRow(rows)
  const columns: TableColumn<LookupRow>[] = [
    ...rowColumns<LookupRow>(cast, opened.open),
    ...SLOTS.map((slot): TableColumn<LookupRow> => ({
      key: `slot${slot}`,
      header: `Slot ${slot + 1}`,
      width: proportional(1, { minWidth: 200 }),
      renderCell: (row) => {
        const member = row.members[slot]
        const hit = filtering && member !== undefined && memberMatches(member, filter)
        return <MemberCard member={member} cast={cast} lists={lists} hit={hit} />
      },
    })),
  ]
  return (
    <>
      <LoadoutConditions
        rows={rows}
        cast={cast}
        lists={lists}
        filter={filter}
        onFilter={(next) => setText(encodeFilter(next))}
      />
      <LookupFilters filters={filters} />
      <LookupBar filters={filters} onReload={reload} shown={sorted.length} />
      <LookupTable rows={sorted} columns={columns} sort={sort} onOpen={opened.open} />
      {opened.row !== undefined && (
        <LoadoutDialog row={opened.row} cast={cast} lists={lists} onClose={opened.close} />
      )}
    </>
  )
}
