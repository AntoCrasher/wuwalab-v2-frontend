import { EmptyNote, Tab, TabList, useTerms, useUrlParam } from '@/ui'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimTimeline } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'
import { BreakdownTable } from './BreakdownTable'
import { damageOf } from '../timeline/hitGroups'
import { ResultSummary } from './ResultSummary'
import { StatusBreakdown } from './StatusBreakdown'
import { roundNote } from './resultFormat'
import { memberColumns, miscColumn, statusRows, totalsOf } from './resultColumns'
import './simResult.css'

type Props = {
  timeline: SimTimeline | null
  team: Member[]
  builds: Map<number, CharacterBuild>
  /** the toolbar's Avg. crit: on, each figure is the crit-rate average; off, every hit crits */
  average: boolean
  /** the rotation's extra info and type, v1's line over the figures */
  meta: string[]
}

type Breakdown = 'full' | 'ns'

/** v1's breakdown tabs; Loop and Selection come with their features. The first is the default. */
const BREAKDOWNS: readonly Breakdown[] = ['full', 'ns']

/** The side panel's Results tab, as v1's: the results block, then the breakdown tabs (the open one in the link, `?breakdown=`). */
export function SimResults({ timeline, team, builds, average, meta }: Props) {
  const [breakdown, setBreakdown] = useUrlParam<Breakdown>('breakdown', 'full', BREAKDOWNS)
  const { lists } = useTerms()
  if (timeline === null || team.length === 0) {
    return <EmptyNote>No result yet.</EmptyNote>
  }
  const columns = memberColumns(timeline.result, team, { average, builds })
  const misc = miscColumn(timeline.result, average)
  const totals = totalsOf(timeline.result, average)
  const note = roundNote(timeline.result)
  return (
    <div className="sim-results">
      <ResultSummary
        timeline={timeline}
        team={team}
        columns={misc === null ? columns : [...columns, misc]}
        meta={note === null ? meta : [...meta, note]}
        full={timeline.result.complete !== false}
        totals={totals}
        average={average}
      />
      <TabList value={breakdown} onChange={(next) => setBreakdown(next as Breakdown)} size="sm">
        <Tab value="full" label="Full Breakdown" />
        <Tab value="ns" label="NS Breakdown" />
      </TabList>
      {breakdown === 'full' && (
        <BreakdownTable
          result={timeline.result}
          totals={totals}
          columns={columns}
          misc={misc}
          statuses={statusRows(timeline.hits, (hit) => damageOf(hit, average), columns.length, lists)}
        />
      )}
      {breakdown === 'ns' && <StatusBreakdown timeline={timeline} team={team} average={average} />}
    </div>
  )
}
