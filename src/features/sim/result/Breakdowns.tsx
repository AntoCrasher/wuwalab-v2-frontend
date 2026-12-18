import type { CharacterBuild } from '@/lib/sim/simBuild'
import { statusesIn } from '@/lib/sim/simLoop'
import type { SimHit, SimResult, SimTimeline } from '@/lib/sim/simTypes'
import { EmptyNote, Tab, TabList, useTerms, useUrlParam } from '@/ui'
import type { Member } from '../simTeam'
import { damageOf } from '../timeline/hitGroups'
import { BreakdownTable } from './BreakdownTable'
import { memberColumns, miscColumn, statusRows, totalsOf } from './resultColumns'
import { secondsText } from './resultFormat'
import { StatusBreakdown } from './StatusBreakdown'
import type { Part } from './usePart'

type Breakdown = 'full' | 'loop' | 'selection' | 'ns'

/** v1's breakdown tabs, Loop only with a loop. The first is the default. */
const BREAKDOWNS: readonly Breakdown[] = ['full', 'loop', 'selection', 'ns']

type Look = { team: Member[]; builds: Map<number, CharacterBuild>; average: boolean }

type PartProps = Look & { result: SimResult; hits: SimHit[] }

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

type TabsProps = {
  value: Breakdown
  onChange: (next: Breakdown) => void
  loop: Part
  selected: Part
  hasSelection: boolean
}

/** A part's game time, in its tab. */
const lengthOf = (part: Part) =>
  part === null ? undefined : <span className="wl-chip-n">{secondsText(part.result.durationFrames)}</span>

function BreakdownTabs({ value, onChange, loop, selected, hasSelection }: TabsProps) {
  return (
    <TabList value={value} onChange={(next) => onChange(next as Breakdown)} size="sm">
      <Tab value="full" label="Full Breakdown" />
      {loop !== null && <Tab value="loop" label="Loop Breakdown" endContent={lengthOf(loop)} />}
      {hasSelection && <Tab value="selection" label="Selection" endContent={lengthOf(selected)} />}
      <Tab value="ns" label="NS Breakdown" />
    </TabList>
  )
}

type Props = Look & {
  timeline: SimTimeline
  loop: Part
  selected: Part
  hasSelection: boolean
}

/** v1's breakdown tabs (the open one in the link, `?breakdown=`): the run's table, its loop's, the selected rows', the statuses' (the selected rows' while rows are selected). */
export function Breakdowns({ timeline, loop, selected, hasSelection, ...look }: Props) {
  const [picked, setPicked] = useUrlParam<Breakdown>('breakdown', 'full', BREAKDOWNS)
  const isOffered = picked === 'loop' ? loop !== null : picked !== 'selection' || hasSelection
  const breakdown = isOffered ? picked : 'full'
  return (
    <>
      <BreakdownTabs
        value={breakdown}
        onChange={setPicked}
        loop={loop}
        selected={selected}
        hasSelection={hasSelection}
      />
      {breakdown === 'full' && <PartTable result={timeline.result} hits={timeline.hits} {...look} />}
      {breakdown === 'loop' && loop !== null && <PartTable {...loop} {...look} />}
      {breakdown === 'selection' && selected === null && (
        <EmptyNote>Shift+click a row number, then another, to measure the rows between them.</EmptyNote>
      )}
      {breakdown === 'selection' && selected !== null && <PartTable {...selected} {...look} />}
      {breakdown === 'ns' && (
        <StatusBreakdown
          timeline={selected === null ? timeline : statusesIn(timeline, selected.window)}
          scope={selected === null ? null : secondsText(selected.result.durationFrames)}
          team={look.team}
          average={look.average}
        />
      )}
    </>
  )
}
