import { Button } from '@/ui'
import { rowLabel } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import { frames } from '../../simFormat'
import { memberOf, type Member } from '../../simTeam'
import { DriftChart } from './DriftChart'
import type { RowTiming } from './rowTiming'

type Props = { timing: RowTiming[]; rows: SimRow[]; team: Member[] }

/** a row that moves the run by more than this on its own is listed */
const SHIFT = 1

function signed(value: number): string {
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}f`
}

function showRow(row: number) {
  document.querySelector(`.rot-table-wrap [data-row="${row}"]`)?.scrollIntoView({ block: 'center' })
}

/** Where the run leaves the recording: the drift over the run, then each row that shifts it by itself. */
export function ImportTiming({ timing, rows, team }: Props) {
  const end = timing[timing.length - 1]
  if (end === undefined) {
    return <p className="import-note">No imported row has played yet.</p>
  }
  const shifts = timing.filter((one) => Math.abs(one.own) > SHIFT)
  const within = timing.filter((one) => Math.abs(one.drift) <= SHIFT).length
  return (
    <>
      <p className="import-note">
        At the last row the sim is {signed(end.drift)} from the recording. {within} of {timing.length} rows
        start within {SHIFT}f of it.
      </p>
      <DriftChart timing={timing} />
      <h4 className="import-sub">Rows that shift the run ({shifts.length})</h4>
      <div className="import-shifts">
        {shifts.map((one) => {
          const row = rows[one.row]
          const names = memberOf(team, row?.character ?? 0)?.names ?? []
          return (
            <div className="import-shift" key={one.row}>
              <Button
                size="sm"
                variant="ghost"
                label={`${one.row + 1} · ${rowLabel(names, row?.ability ?? null)}`}
                tooltip={`Recorded ${frames(one.recorded)}f, sim ${frames(one.sim)}f. Show the row.`}
                onClick={() => showRow(one.row)}
              />
              <span className={`import-shift-own ${one.own > 0 ? 'is-late' : 'is-early'}`}>
                {signed(one.own)}
              </span>
              <span className="import-shift-drift">{signed(one.drift)}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}
