import { useMemo } from 'react'
import type { RosterEcho } from '@/lib/echoRosterTypes'
import { Chip, EmptyPanel, LoadGate, useJson, useUrlFlag, useUrlParam } from '@/ui'
import { RosterTabs, RosterToolbar, type Sort } from '../RosterBar'
import { EchoCard } from './EchoCard'
import '../characters.css'
import './echoes.css'

/** v1's tabs: an echo's cost, the highest first. */
const TABS = [
  { key: '4', label: '4 Cost' },
  { key: '3', label: '3 Cost' },
  { key: '1', label: '1 Cost' },
]
const TAB_KEYS = TABS.map((tab) => tab.key)

/** The tab, sort, element and filter in the link; unimplemented echoes show with `all`. */
function useChoice() {
  const [tab, setTab] = useUrlParam<string>('tab', '4', TAB_KEYS)
  const [sort, setSort] = useUrlParam<Sort>('sort', 'latest', ['latest', 'az'])
  const [element, setElement] = useUrlParam<string>('element', '')
  const [query, setQuery] = useUrlParam<string>('q', '')
  const [all, setAll] = useUrlFlag('all')
  return { tab, setTab, sort, setSort, element, setElement, query, setQuery, all, setAll }
}

function shownOf(echoes: RosterEcho[], choice: ReturnType<typeof useChoice>): RosterEcho[] {
  const needle = choice.query.trim().toLowerCase()
  const shown = echoes.filter(
    (echo) =>
      String(echo.cost) === choice.tab &&
      (choice.all || echo.implemented) &&
      (needle === '' || echo.name.toLowerCase().includes(needle)) &&
      (choice.element === '' || String(echo.element) === choice.element),
  )
  return choice.sort === 'az'
    ? shown.sort((a, b) => a.name.localeCompare(b.name))
    : shown.sort((a, b) => b.releaseOrder - a.releaseOrder)
}

function Roster({ echoes }: { echoes: RosterEcho[] }) {
  const choice = useChoice()
  // a tab counts what the Implemented only switch leaves
  const listed = echoes.filter((echo) => choice.all || echo.implemented)
  const counts = Object.fromEntries(
    TABS.map((tab) => [tab.key, listed.filter((echo) => String(echo.cost) === tab.key).length]),
  )
  const elements = useMemo(
    () => [...new Set(echoes.map((echo) => echo.element))].sort((a, b) => a - b),
    [echoes],
  )
  const shown = shownOf(echoes, choice)
  return (
    <>
      <RosterTabs
        tabs={TABS}
        counts={counts}
        tab={choice.tab}
        onTab={choice.setTab}
        sort={choice.sort}
        onSort={choice.setSort}
      />
      <RosterToolbar
        noun="echoes"
        query={choice.query}
        onQuery={choice.setQuery}
        elements={elements}
        element={choice.element === '' ? null : Number(choice.element)}
        onElement={(next) => choice.setElement(next === null ? '' : String(next))}
        extra={
          <Chip
            label="Implemented only"
            tooltip="Hide the echoes whose skills are not imported yet"
            isOn={!choice.all}
            onToggle={() => choice.setAll(!choice.all)}
          />
        }
      />
      {shown.length === 0 ? (
        <EmptyPanel title="No echoes found" detail="Try another name or clear the filters." />
      ) : (
        <div className="char-grid">
          {shown.map((echo) => (
            <EchoCard key={echo.id} echo={echo} />
          ))}
        </div>
      )}
    </>
  )
}

/** v1's /echoes: every echo in the game by cost, the implemented ones open their frame data. */
export function EchoesPage() {
  const loaded = useJson<RosterEcho[]>('/api/echoes')
  return (
    <div className="roster-page">
      <div className="roster-hdr">
        <div className="roster-kicker">Wuthering Waves echoes</div>
        <h1 className="roster-title">Echoes</h1>
        <div className="roster-sub">Type, sonata sets and frame data for every implemented echo.</div>
      </div>
      <LoadGate loaded={loaded}>{(echoes) => <Roster echoes={echoes} />}</LoadGate>
    </div>
  )
}
