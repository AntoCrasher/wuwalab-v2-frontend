import type { ReactNode } from 'react'
import { EmptyNote } from '@/ui'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { RunWindow } from '@/lib/sim/simLoop'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { useSelectedWindow } from '../rowSelection'
import type { Member } from '../simTeam'
import { EnergyBlock } from './EnergyBlock'
import { Breakdowns } from './Breakdowns'
import { ResultSummary } from './ResultSummary'
import { roundNote } from './resultFormat'
import { memberColumns, miscColumn, totalsOf } from './resultColumns'
import { usePart } from './usePart'
import './simResult.css'

type Props = {
  timeline: SimTimeline | null
  rows: SimRow[]
  /** the loop's frames in the run; null: no loop */
  loop: RunWindow | null
  team: Member[]
  builds: Map<number, CharacterBuild>
  /** the toolbar's Avg. crit: on, each figure is the crit-rate average; off, every hit crits */
  average: boolean
  echoOptions: EchoOptions
  /** the rotation's extra info and type, v1's line over the figures */
  meta: string[]
  /** what stands between the figures and the breakdowns (the read-only page's video) */
  children?: ReactNode
  /** false: no Selection tab (a table whose rows cannot be selected) */
  hasSelection?: boolean
}

/** The side panel's Results tab, as v1's: the results block, then the breakdowns. */
export function SimResults(props: Props) {
  const {
    timeline,
    rows,
    loop,
    team,
    builds,
    average,
    meta,
    echoOptions,
    children,
    hasSelection = true,
  } = props
  const part = usePart(timeline, loop)
  const selected = usePart(timeline, useSelectedWindow({ timeline, rows }))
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
        loop={part === null ? null : totalsOf(part.result, average)}
      >
        <EnergyBlock energy={timeline.energy ?? []} team={team} builds={builds} options={echoOptions} />
      </ResultSummary>
      {children}
      <Breakdowns {...{ timeline, loop: part, selected, hasSelection, team, builds, average }} />
    </div>
  )
}
