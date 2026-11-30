import { useMemo } from 'react'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { EmptyRow } from './EmptyRow'
import { RotationRow, type RowEdit } from './RotationRow'
import { RotationSubRow } from './RotationSubRow'
import type { Member } from '../simTeam'
import { rowDataOf, type RowData } from './rowData'
import { withSwapFrame } from './swapHost'
import { useTableEdit, type Change } from './useTableEdit'
import './simEdit.css'

type Props = {
  rows: SimRow[]
  /** the characters the rows can be for: the team's */
  team: Member[]
  timeline: SimTimeline | null
  onChange: Change
  onUndo: () => void
  onRedo: () => void
}

type GroupProps = {
  rows: SimRow[]
  index: number
  team: Member[]
  data: RowData
  /** the run's time stop windows */
  stops: [number, number][]
  edit: RowEdit
  onChange: Change
}

/** Each column's head and its look: v1's figure columns (Time, DMG) read brighter and larger; Length is one of them. */
const HEADS: [string, string][] = [
  ['#', 'rot-th rot-th--num'],
  ['Character', 'rot-th'],
  ['Skill', 'rot-th'],
  ['SwapF', 'rot-th rot-th--frame'],
  ['CancelF', 'rot-th rot-th--frame'],
  ['Cancel', 'rot-th'],
  ['Time', 'rot-th rot-th--stat'],
  ['Length', 'rot-th rot-th--stat'],
  ['Concerto', 'rot-th rot-th--stat'],
  ['Energy', 'rot-th rot-th--stat'],
  ['DMG', 'rot-th rot-th--dmg'],
  ['Forte', 'rot-th'],
  ['', 'rot-th'],
]

const NO_STOPS: [number, number][] = []

/** One rotation row, then a "↳" sub-row per side skill it set off. */
function RowGroup({ rows, index, team, data, stops, edit, onChange }: GroupProps) {
  const row = rows[index]
  if (row === undefined) {
    return null
  }
  return (
    <>
      <RotationRow
        row={row}
        index={index}
        data={data}
        stops={stops}
        onSwap={(frame) => onChange(withSwapFrame(rows, index, team, frame), `swap ${index}`)}
        team={team}
        onSet={(next, key) =>
          onChange(
            rows.map((one, at) => (at === index ? next : one)),
            key,
          )
        }
        onRemove={() => onChange(rows.filter((_, at) => at !== index))}
        edit={edit}
      />
      {data.subs.map((sub) => (
        <RotationSubRow key={sub.label} label={sub.label} hits={sub.hits} character={data.member} />
      ))}
    </>
  )
}

export function RotationTable({ rows, team, timeline, onChange, onUndo, onRedo }: Props) {
  const table = useTableEdit(rows, onChange, { undo: onUndo, redo: onRedo })
  const data = useMemo(() => rowDataOf(rows, team, timeline), [rows, team, timeline])
  const stops = timeline?.stops ?? NO_STOPS

  return (
    <div
      className="rot-table-wrap"
      onMouseMove={table.insert.onMouseMove}
      onMouseLeave={table.insert.onMouseLeave}
      onFocus={table.onFocus}
    >
      <div className="rot-header">
        {HEADS.map(([head, look], index) => (
          <span key={`${index} ${head}`} className={look}>
            {head}
          </span>
        ))}
      </div>
      {rows.map((row, index) => {
        const own = data[index]
        return own === undefined ? null : (
          <RowGroup
            key={`${index} ${row.character} ${row.name}`}
            rows={rows}
            index={index}
            team={team}
            data={own}
            stops={stops}
            edit={table.edit(index)}
            onChange={table.apply}
          />
        )
      })}
      {team.length > 0 && (
        <EmptyRow
          key={rows.length}
          rows={rows}
          team={team}
          onChange={table.apply}
          onEnter={table.emptyEnter}
        />
      )}
    </div>
  )
}
