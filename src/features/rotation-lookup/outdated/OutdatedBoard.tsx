import { useMemo, type ReactNode } from 'react'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { CalculationPanels, Chip, useCalculations, useUrlFlag } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { useRotationActions } from '../rotations/useRotationActions'
import { LookupFilters } from '../shared/LookupFilters'
import { LookupTable } from '../shared/LookupTable'
import { RotationName } from '../shared/RotationName'
import { useCast } from '../shared/useCast'
import { useLookupFilters } from '../shared/useLookupFilters'
import { useLookupSort } from '../shared/useLookupSort'
import { useOpenRow } from '../shared/useOpenRow'
import { usePicks } from '../shared/usePicks'
import { useLookupList } from '../useLookupList'
import { isChanged, isUnchecked, outdatedSorters } from './findings'
import { OutdatedDialog } from './OutdatedDialog'
import { OutdatedBar } from './OutdatedBar'
import { outdatedColumns } from './outdatedColumns'

/** The page's own two filters (?changed, ?unchecked), over what the shared ones show. */
function useFindingFilters(shown: LookupRow[]) {
  const [changedOnly, setChangedOnly] = useUrlFlag('changed')
  const [uncheckedOnly, setUncheckedOnly] = useUrlFlag('unchecked')
  const rows = useMemo(
    () => shown.filter((row) => (!changedOnly || isChanged(row)) && (!uncheckedOnly || isUnchecked(row))),
    [shown, changedOnly, uncheckedOnly],
  )
  const chips = (
    <>
      <Chip
        label="Changed"
        tooltip="Only rotations the engine gives another result for now"
        count={shown.filter(isChanged).length}
        isOn={changedOnly}
        onToggle={() => setChangedOnly(!changedOnly)}
      />
      <Chip
        label="Not checked"
        tooltip="Only results from an earlier engine or data version, not checked with this one"
        count={shown.filter(isUnchecked).length}
        isOn={uncheckedOnly}
        onToggle={() => setUncheckedOnly(!uncheckedOnly)}
      />
    </>
  )
  return { rows, chips }
}

/** Every rotation's stored result against what the engine gives now, checked and accepted from here. */
export function OutdatedBoard({ initial, roster }: { initial: LookupRow[]; roster: RosterCharacter[] }) {
  const cast = useCast(roster)
  const { rows, reload } = useLookupList(initial)
  const calculations = useCalculations(reload)
  const actions = useRotationActions(calculations, reload)
  const filters = useLookupFilters(rows, cast)
  const { rows: shown, chips } = useFindingFilters(filters.shown)
  const sorters = useMemo(() => outdatedSorters(cast), [cast])
  const { sorted, ...sort } = useLookupSort(shown, sorters)
  const picks = usePicks(sorted)
  const opened = useOpenRow(rows)
  const picked = sorted.filter((row) => picks.has(row.id))
  const listed = new Set(rows.filter((row) => row.failures.length > 0).map((row) => row.id))
  const nameOf = (id: number): ReactNode => <RotationName id={id} rows={rows} cast={cast} />
  return (
    <>
      <CalculationPanels calculations={calculations} nameOf={nameOf} listed={listed} />
      <div className="lookup-tab">
        <LookupFilters filters={filters} extra={chips} />
        <OutdatedBar filters={filters} shown={sorted} picked={picked} actions={actions} onReload={reload} />
        <LookupTable
          rows={sorted}
          columns={outdatedColumns(cast, actions, opened.open)}
          sort={sort}
          picks={picks}
          onOpen={opened.open}
        />
        {opened.row !== undefined && (
          <OutdatedDialog row={opened.row} cast={cast} actions={actions} onClose={opened.close} />
        )}
      </div>
    </>
  )
}
