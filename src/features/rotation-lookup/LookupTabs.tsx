import type { ReactNode } from 'react'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { v1ListPath, withKnownTeams, type V1List } from '@/lib/unmigrated'
import { CalculationPanels, LoadGate, Tab, TabList, useCalculations, useJson, useUrlParam } from '@/ui'
import { LoadoutTab } from './loadout/LoadoutTab'
import type { LookupRow } from './lookupTypes'
import { RotationsTab } from './rotations/RotationsTab'
import { RowsTab } from './rows/RowsTab'
import { RotationName } from './shared/RotationName'
import { useCast } from './shared/useCast'
import { useLookupFilters } from './shared/useLookupFilters'
import { TimingTab } from './timing/TimingTab'
import { UnmigratedTab } from './unmigrated/UnmigratedTab'
import { useKitLists } from './useKitLists'
import { useLookupList } from './useLookupList'

const TABS = [
  ['rotations', 'Rotations'],
  ['rows', 'Rows'],
  ['timing', 'Timing'],
  ['loadout', 'Loadout'],
  ['unmigrated', 'Unmigrated'],
] as const

type LookupTab = (typeof TABS)[number][0]

/** The page's tabs over one list of rotations, the calculations running above them. */
export function LookupTabs({ initial, roster }: { initial: LookupRow[]; roster: RosterCharacter[] }) {
  const [tab, setTab] = useUrlParam<LookupTab>(
    'tab',
    'rotations',
    TABS.map(([key]) => key),
  )
  const cast = useCast(roster)
  const { rows, version, reload, onRow } = useLookupList(initial)
  const calculations = useCalculations(reload)
  const filters = useLookupFilters(rows, cast)
  const lists = useKitLists()
  const v1 = useJson<V1List>(v1ListPath(true))
  const nameOf = (id: number): ReactNode => <RotationName id={id} rows={rows} cast={cast} />
  const listed = new Set(rows.filter((row) => row.failures.length > 0).map((row) => row.id))
  const props = { rows, filters, cast, calculations, reload, onRow }
  return (
    <>
      <TabList value={tab} onChange={(next) => setTab(next as LookupTab)} hasDivider>
        {TABS.map(([key, label]) => (
          <Tab key={key} value={key} label={label} />
        ))}
      </TabList>
      <CalculationPanels calculations={calculations} nameOf={nameOf} listed={listed} />
      <div className="lookup-tab">
        {tab === 'rotations' && <RotationsTab {...props} />}
        {tab === 'timing' && <TimingTab {...props} />}
        {tab === 'rows' && (
          <LoadGate loaded={lists}>
            {(kit) => <RowsTab rows={rows} cast={cast} lists={kit} version={version} reload={reload} />}
          </LoadGate>
        )}
        {tab === 'unmigrated' && (
          <LoadGate loaded={v1}>
            {(list) => <UnmigratedTab list={withKnownTeams(list, roster)} cast={cast} />}
          </LoadGate>
        )}
        {tab === 'loadout' && (
          <LoadGate loaded={lists}>{(kit) => <LoadoutTab {...props} lists={kit} />}</LoadGate>
        )}
      </div>
    </>
  )
}
