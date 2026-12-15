import type { CSSProperties } from 'react'
import { useTerms } from '@/ui'
import type { SimResult } from '@/lib/sim/simTypes'
import { damageText, framesText, secondsText, shareText } from './resultFormat'
import {
  NEGATIVE_STATUS,
  typeRows,
  type ResultColumn,
  type ResultTotals,
  type TypeRow,
} from './resultColumns'

const colored = (color: string) => ({ '--char-color': color }) as CSSProperties

function Damage({ value }: { value: number }) {
  return value > 0 ? <>{damageText(value)}</> : <span className="bkd-none">—</span>
}

/** `over`: the overtime frames past the round, in the frame count's brackets: (7200f +30f) */
function Time({ frames, over = 0 }: { frames: number; over?: number }) {
  if (frames <= 0) return <span className="bkd-none">—</span>
  return (
    <>
      {secondsText(frames)}
      {over > 0 ? (
        <span className="bkd-frames bkd-frames-over">
          ({frames}f <span className="bkd-over">+{over}f</span>)
        </span>
      ) : (
        <span className="bkd-frames">{framesText(frames)}</span>
      )}
    </>
  )
}

function TypeLine({ row }: { row: TypeRow }) {
  return (
    <tr>
      <td className="bkd-td bkd-label">{row.label}</td>
      {row.cells.map((value, index) => (
        <td key={index} className="bkd-td">
          <Damage value={value} />
        </td>
      ))}
      <td className="bkd-td bkd-misc-val">{row.misc > 0 && damageText(row.misc)}</td>
      <td className="bkd-td bkd-total">
        <Damage value={row.total} />
      </td>
    </tr>
  )
}

/** The totals, then v1's Time row: each member's time on field, the run's length under Misc, its DPS under Total. */
function Totals({ result, totals, columns, misc }: Props) {
  return (
    <>
      <tr className="bkd-row-total">
        <td className="bkd-td bkd-label">Total</td>
        {columns.map((column) => (
          <td key={column.key} className="bkd-td" style={colored(column.color)}>
            <Damage value={column.damage} />
          </td>
        ))}
        <td className="bkd-td bkd-misc-val">
          <Damage value={misc?.damage ?? 0} />
        </td>
        <td className="bkd-td bkd-total">{damageText(totals.damage)}</td>
      </tr>
      <tr className="bkd-row-time">
        <td className="bkd-td bkd-label">Time</td>
        {columns.map((column) => (
          <td key={column.key} className="bkd-td">
            <Time frames={column.frames ?? 0} />
          </td>
        ))}
        <td className="bkd-td">
          <Time
            frames={result.durationFrames - (result.overtimeFrames ?? 0)}
            over={result.overtimeFrames ?? 0}
          />
        </td>
        <td className="bkd-td bkd-dps">{damageText(totals.dps)}</td>
      </tr>
    </>
  )
}

/** `misc`: null when the run has no Misc damage; its column stays, as v1's, and holds the run's length */
type Props = {
  result: SimResult
  totals: ResultTotals
  columns: ResultColumn[]
  misc: ResultColumn | null
  /** the Negative Status row status by status (`statusRows`): they stand in for it when there are any */
  statuses?: TypeRow[]
}

/**
 * v1's breakdown table: damage by type for each member, Misc and all, then the totals and the times, and the team's
 * share bar under it.
 */
export function BreakdownTable({ result, totals, columns, misc, statuses = [] }: Props) {
  const { lists } = useTerms()
  const rows = typeRows(columns, misc, lists).flatMap((row) =>
    row.type === NEGATIVE_STATUS && statuses.length > 0 ? statuses : [row],
  )
  const all = misc === null ? columns : [...columns, misc]
  return (
    <div className="bkd">
      <table className="bkd-table">
        <thead>
          <tr>
            <th className="bkd-th" />
            {columns.map((column) => (
              <th key={column.key} className="bkd-th bkd-char" style={colored(column.color)}>
                {column.name}
                {column.tag !== '' && <span className="build-tag">{column.tag}</span>}
              </th>
            ))}
            <th className="bkd-th bkd-misc-hdr">Misc</th>
            <th className="bkd-th bkd-total">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <TypeLine key={`${row.type} ${row.label}`} row={row} />
          ))}
          <Totals result={result} totals={totals} columns={columns} misc={misc} />
        </tbody>
      </table>
      {totals.damage > 0 && (
        <div className="bkd-share">
          {all.map((column) => (
            <span key={column.key} style={{ width: shareText(column.share), background: column.color }} />
          ))}
        </div>
      )}
    </div>
  )
}
