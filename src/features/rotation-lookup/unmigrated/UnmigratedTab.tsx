import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { withKnownTeams, type V1List } from '@/lib/unmigrated'
import { Chip, ChipRow, TextInput, useUrlFlag, useUrlParam } from '@/ui'
import type { Cast } from '../shared/cast'
import { LookupTable } from '../shared/LookupTable'
import { Tally } from '../shared/Tally'
import { useLookupSort } from '../shared/useLookupSort'
import { unmigratedColumns } from './unmigratedColumns'
import { pickRows, rowOf, unmigratedSorters, type UnmigratedRow, type VerifiedPick } from './unmigratedRows'

type ChipsProps = { rows: UnmigratedRow[]; pick: VerifiedPick; onPick: (next: VerifiedPick) => void }

/** By v1's verification; pressed again: both. */
function VerifiedChips({ rows, pick, onPick }: ChipsProps) {
  const verified = rows.filter((row) => row.verified).length
  const chips: [VerifiedPick, string, number][] = [
    ['1', 'Verified', verified],
    ['0', 'Not verified', rows.length - verified],
  ]
  return chips.map(([key, label, count]) => (
    <Chip
      key={key}
      label={label}
      count={count}
      isOn={pick === key}
      onToggle={() => onPick(pick === key ? '' : key)}
    />
  ))
}

type Props = { all: V1List; roster: RosterCharacter[]; cast: Cast }

/** The rotations still only on v1, with v1's figures; a row opens it to read. */
export function UnmigratedTab({ all, roster, cast }: Props) {
  const navigate = useNavigate()
  const [query, setQuery] = useUrlParam<string>('q', '')
  const [verified, setVerified] = useUrlParam<VerifiedPick>('verified', '', ['', '1', '0'])
  const [portable, setPortable] = useUrlFlag('portable')
  const portableCount = useMemo(() => withKnownTeams(all, roster, true).unmigrated.length, [all, roster])
  const rows = useMemo(
    () => withKnownTeams(all, roster, portable).unmigrated.map(rowOf),
    [all, roster, portable],
  )
  const shown = useMemo(() => pickRows(rows, cast, query, verified), [rows, cast, query, verified])
  const sorters = useMemo(() => unmigratedSorters(cast), [cast])
  const { sorted, ...sort } = useLookupSort(shown, sorters)
  const open = (id: number) => void navigate(`/sim/${id}/v1`)
  return (
    <>
      <ChipRow>
        <Chip
          label="Can be ported"
          tooltip="Only teams whose characters all work in v2's simulator"
          count={portableCount}
          isOn={portable}
          onToggle={() => setPortable(!portable)}
        />
        <VerifiedChips rows={rows} pick={verified} onPick={setVerified} />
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
