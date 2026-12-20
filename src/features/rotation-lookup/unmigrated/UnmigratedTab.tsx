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
import {
  pickRows,
  rowOf,
  unmigratedSorters,
  type PortedPick,
  type UnmigratedRow,
  type VerifiedPick,
} from './unmigratedRows'

type ChipsProps<T extends string> = {
  rows: UnmigratedRow[]
  pick: T | ''
  onPick: (next: T | '') => void
  is: (row: UnmigratedRow) => boolean
  labels: [string, string]
}

/** Two chips over one yes/no of the rows; pressed again: both. */
function PairChips({ rows, pick, onPick, is, labels }: ChipsProps<'1' | '0'>) {
  const yes = rows.filter(is).length
  const chips: ['1' | '0', string, number][] = [
    ['1', labels[0], yes],
    ['0', labels[1], rows.length - yes],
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

/** Every v1 rotation of a known team, ported or not, by id. */
function allRows(all: V1List, roster: RosterCharacter[], portable: boolean): UnmigratedRow[] {
  const known = withKnownTeams(all, roster, portable)
  const left = known.unmigrated.map((one) => rowOf(one, false))
  return [...left, ...known.ported.map((one) => rowOf(one, true))].sort((one, two) => one.id - two.id)
}

type BarProps = { query: string; onQuery: (next: string) => void; count: number }

function SearchBar({ query, onQuery, count }: BarProps) {
  return (
    <div className="lookup-bar">
      <div className="lookup-search">
        <TextInput
          label="Search"
          isLabelHidden
          size="sm"
          value={query}
          placeholder="Search id, type, info, character, author, calcer"
          onChange={onQuery}
        />
      </div>
      <Tally parts={[{ count, one: 'rotation', many: 'rotations' }]} />
    </div>
  )
}

type Props = { all: V1List; roster: RosterCharacter[]; cast: Cast }

/** v1's rotations, ported or not, with v1's figures; a row opens what it was on v1. */
export function UnmigratedTab({ all, roster, cast }: Props) {
  const navigate = useNavigate()
  const [query, setQuery] = useUrlParam<string>('q', '')
  const [verified, setVerified] = useUrlParam<VerifiedPick>('verified', '', ['', '1', '0'])
  const [ported, setPorted] = useUrlParam<PortedPick>('ported', '', ['', '1', '0'])
  const [portable, setPortable] = useUrlFlag('portable')
  const portableCount = useMemo(() => withKnownTeams(all, roster, true).unmigrated.length, [all, roster])
  const rows = useMemo(() => allRows(all, roster, portable), [all, roster, portable])
  const shown = useMemo(
    () => pickRows(rows, cast, { query, verified, ported }),
    [rows, cast, query, verified, ported],
  )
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
        <PairChips
          rows={rows}
          pick={ported}
          onPick={setPorted}
          is={(row) => row.ported}
          labels={['Migrated', 'Unmigrated']}
        />
        <PairChips
          rows={rows}
          pick={verified}
          onPick={setVerified}
          is={(row) => row.verified}
          labels={['Verified', 'Not verified']}
        />
      </ChipRow>
      <SearchBar query={query} onQuery={setQuery} count={sorted.length} />
      <LookupTable rows={sorted} columns={unmigratedColumns(cast, open)} sort={sort} onOpen={open} />
    </>
  )
}
