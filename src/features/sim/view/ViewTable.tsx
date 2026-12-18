import { Fragment, useMemo } from 'react'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { Loop } from '@/lib/sim/simLoop'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { withEnergyNotes } from '../energyNotes'
import { HitDetailsProvider } from '../hits/HitDetailsProvider'
import type { Member } from '../simTeam'
import { CellHoverProvider } from '../table/CellHoverProvider'
import { MarkerRow } from '../table/MarkerRow'
import { RotationSubRow } from '../table/RotationSubRow'
import { rowDataOf, type RowData } from '../table/rowData'
import { StatusRows } from '../table/StatusRows'
import { TableHead } from '../table/TableHead'
import { TimeTextContext } from '../table/timeText'
import { shownRows } from './rowFilter'
import { TimeHead } from './TimeHead'
import { useTimeMode } from './useTimeMode'
import { useViewTools } from './useViewTools'
import { ViewRow } from './ViewRow'

type Props = {
  rows: SimRow[]
  loop: Loop
  /** only the loop's rows (its breakdown is open beside them) */
  onlyLoop: boolean
  team: Member[]
  builds: Map<number, CharacterBuild>
  timeline: SimTimeline
  options: EchoOptions
}

const NO_STOPS: [number, number][] = []

function Markers({ at, loop }: { at: number; loop: Loop }) {
  return (
    <>
      {loop.start === at && <MarkerRow marker="start" />}
      {loop.end === at && <MarkerRow marker="end" />}
    </>
  )
}

/** The lines under a row: its side skills, its status rows. */
function UnderRow({ data }: { data: RowData }) {
  return (
    <>
      {data.subs.map((sub) => (
        <RotationSubRow key={sub.label} label={sub.label} hits={sub.hits} character={data.member} />
      ))}
      <StatusRows lines={data.statuses} />
    </>
  )
}

/** The break where a search's table skips forward. */
function Gap({ skipped }: { skipped: number }) {
  return (
    <div className="rot-row rot-view-gap">
      {skipped} {skipped === 1 ? 'action' : 'actions'} hidden
    </div>
  )
}

const LOOKS = { hit: 'is-hit', context: 'is-context' }

/** The rotation table to read only: the loop alone while its breakdown is open, else all of it with the loop marked. */
export function ViewTable({ rows, loop, onlyLoop, team, builds, timeline, options }: Props) {
  const { query, frames } = useViewTools()
  const { mode, text, next } = useTimeMode(timeline.result)
  const data = useMemo(
    () => rowDataOf(rows, team, withEnergyNotes(timeline, team, builds, options)),
    [rows, team, timeline, builds, options],
  )
  const shown = shownRows(rows, data, onlyLoop ? loop : null, query)
  const marked = !onlyLoop && loop.end > loop.start
  return (
    <HitDetailsProvider timeline={timeline} team={team}>
      <CellHoverProvider>
        <TimeTextContext value={text}>
          <div className={frames ? 'rot-table-wrap rot-view' : 'rot-table-wrap rot-view no-frames'}>
            <TableHead time={<TimeHead mode={mode} onNext={next} />} />
            {shown.map(({ look, skipped, ...one }) => (
              <Fragment key={one.index}>
                {skipped > 0 && <Gap skipped={skipped} />}
                {marked && <Markers at={one.index} loop={loop} />}
                <ViewRow
                  {...one}
                  stops={timeline.stops ?? NO_STOPS}
                  className={look === null ? '' : LOOKS[look]}
                />
                <UnderRow data={one.data} />
              </Fragment>
            ))}
            {marked && <Markers at={rows.length} loop={loop} />}
          </div>
        </TimeTextContext>
      </CellHoverProvider>
    </HitDetailsProvider>
  )
}
