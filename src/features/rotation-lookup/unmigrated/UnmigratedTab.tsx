import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { V1List } from '@/lib/unmigrated'
import { Chip, ChipRow, TextInput, useUrlParam } from '@/ui'
import type { Cast } from '../shared/cast'
import { LookupTable } from '../shared/LookupTable'
import { Tally } from '../shared/Tally'
import { useLookupSort } from '../shared/useLookupSort'
import { unmigratedColumns } from './unmigratedColumns'
import { pickRows, rowOf, unmigratedSorters, type VerifiedPick } from './unmigratedRows'

/** The rotations still only on v1, with v1's figures; a row opens it to read. */
export function UnmigratedTab({ list, cast }: { list: V1List; cast: Cast }) {
  const navigate = useNavigate()
  const [query, setQuery] = useUrlParam<string>('q', '')
  const [verified, setVerified] = useUrlParam<VerifiedPick>('verified', '', ['', '1', '0'])
  const rows = useMemo(() => list.unmigrated.map(rowOf), [list])
  const shown = useMemo(() => pickRows(rows, cast, query, verified), [rows, cast, query, verified])
  const sorters = useMemo(() => unmigratedSorters(cast), [cast])
  const { sorted, ...sort } = useLookupSort(shown, sorters)
  const verifiedCount = rows.filter((row) => row.verified).length
  const open = (id: number) => void navigate(`/sim/${id}/v1`)
  const chip = (pick: Exclude<VerifiedPick, ''>, label: string, count: number) => (
    <Chip
      label={label}
      count={count}
      isOn={verified === pick}
      onToggle={() => setVerified(verified === pick ? '' : pick)}
    />
  )
  return (
    <>
      <ChipRow>
        {chip('1', 'Verified', verifiedCount)}
        {chip('0', 'Not verified', rows.length - verifiedCount)}
      </ChipRow>
      <div className="lookup-bar">
        <div className="lookup-search">
          <TextInput
            label="Search"
            isLabelHidden
            size="sm"
            value={query}
            placeholder="Search id, type, info, character, author, calcer"
            onChange={setQuery}
          />
        </div>
        <Tally parts={[{ count: sorted.length, one: 'rotation', many: 'rotations' }]} />
      </div>
      <LookupTable rows={sorted} columns={unmigratedColumns(cast, open)} sort={sort} onOpen={open} />
    </>
  )
}
