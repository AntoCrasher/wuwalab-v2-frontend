import { useMemo } from 'react'
import { EmptyNote, Tab, TabList, useTerms, useUrlParam } from '@/ui'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { hitsIn, windowResult, type RunWindow } from '@/lib/sim/simLoop'
import type { SimHit, SimResult, SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { useSelectedWindow } from '../rowSelection'
import type { Member } from '../simTeam'
import { EnergyBlock } from './EnergyBlock'
import { BreakdownTable } from './BreakdownTable'
import { damageOf } from '../timeline/hitGroups'
import { ResultSummary } from './ResultSummary'
import { StatusBreakdown } from './StatusBreakdown'
import { roundNote, secondsText } from './resultFormat'
import { memberColumns, miscColumn, statusRows, totalsOf } from './resultColumns'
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
}

type Breakdown = 'full' | 'loop' | 'selection' | 'ns'

/** v1's breakdown tabs, Loop only with a loop. The first is the default. */
const BREAKDOWNS: readonly Breakdown[] = ['full', 'loop', 'selection', 'ns']

/** A window's figures and the hits they count: the loop's, the selected rows'; null: none. */
function usePart(timeline: SimTimeline | null, window: RunWindow | null) {
  return useMemo(() => {
    const result = timeline === null || window === null ? null : windowResult(timeline, window)
    return timeline === null || window === null || result === null
      ? null
      : { result, hits: hitsIn(timeline, window) }
  }, [timeline, window])
}

type PartProps = Pick<Props, 'team' | 'builds' | 'average'> & { result: SimResult; hits: SimHit[] }

/** The breakdown table of the run, or of a part of it. */
function PartTable({ result, hits, team, builds, average }: PartProps) {
  const { lists } = useTerms()
  const columns = memberColumns(result, team, { average, builds })
  return (
    <BreakdownTable
      result={result}
      totals={totalsOf(result, average)}
      columns={columns}
      misc={miscColumn(result, average)}
      statuses={statusRows(hits, (hit) => damageOf(hit, average), columns.length, lists)}
    />
  )
}

type Part = ReturnType<typeof usePart>

type TabsProps = { value: Breakdown; onChange: (next: Breakdown) => void; loop: Part; selected: Part }

/** A part's game time, in its tab. */
const lengthOf = (part: Part) =>
  part === null ? undefined : <span className="wl-chip-n">{secondsText(part.result.durationFrames)}</span>

function BreakdownTabs({ value, onChange, loop, selected }: TabsProps) {
  return (
    <TabList value={value} onChange={(next) => onChange(next as Breakdown)} size="sm">
      <Tab value="full" label="Full Breakdown" />
      {loop !== null && <Tab value="loop" label="Loop Breakdown" endContent={lengthOf(loop)} />}
      <Tab value="selection" label="Selection" endContent={lengthOf(selected)} />
      <Tab value="ns" label="NS Breakdown" />
    </TabList>
  )
}

/** The side panel's Results tab, as v1's: the results block, then the breakdown tabs (the open one in the link, `?breakdown=`). */
export function SimResults({ timeline, rows, loop, team, builds, average, meta, echoOptions }: Props) {
  const [picked, setBreakdown] = useUrlParam<Breakdown>('breakdown', 'full', BREAKDOWNS)
  const part = usePart(timeline, loop)
  const selected = usePart(timeline, useSelectedWindow({ timeline, rows }))
  const breakdown = picked === 'loop' && part === null ? 'full' : picked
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
      <BreakdownTabs value={breakdown} onChange={setBreakdown} loop={part} selected={selected} />
      {breakdown === 'full' && (
        <PartTable
          result={timeline.result}
          hits={timeline.hits}
          team={team}
          builds={builds}
          average={average}
        />
      )}
      {breakdown === 'loop' && part !== null && (
        <PartTable {...part} team={team} builds={builds} average={average} />
      )}
      {breakdown === 'selection' && selected === null && (
        <EmptyNote>Shift+click a row number, then another, to measure the rows between them.</EmptyNote>
      )}
      {breakdown === 'selection' && selected !== null && (
        <PartTable {...selected} team={team} builds={builds} average={average} />
      )}
      {breakdown === 'ns' && <StatusBreakdown timeline={timeline} team={team} average={average} />}
    </div>
  )
}
