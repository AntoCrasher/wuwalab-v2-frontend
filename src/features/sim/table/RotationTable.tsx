import { forteAt, type GaugeValue } from '@/lib/sim/simForte'
import type { SimCast, SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { EmptyRow } from './EmptyRow'
import { RotationRow, type RowEdit } from './RotationRow'
import { RotationSubRow } from './RotationSubRow'
import {
  cancelOf,
  castsOfRow,
  echoCutOf,
  errorsOfRow,
  hitsOfRow,
  subRowsOf,
  swapOf,
  warningsOfRow,
} from '../simFormat'
import { memberOf, type Member } from '../simTeam'
import { nextAfter, swapHostOf, withSwapFrame } from './swapHost'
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
  timeline: SimTimeline | null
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

/** The row's forte gauges just before its cast ends (what the next row's cast does at that frame is not counted). */
function forteOfRow(timeline: SimTimeline | null, member: Member, casts: SimCast[]): GaugeValue[] | null {
  const end = casts.at(-1)?.end
  if (timeline === null || end === undefined || member.forte.length === 0) {
    return null
  }
  return forteAt(timeline, member.id, member.forte, end - 1e-3)
}

/** A row for a character that is not on the team: shown by its id, uncolored, with nothing to pick. */
function missing(id: number): Member {
  return {
    id,
    label: String(id),
    color: '#8c8f99',
    icon: null,
    echoAt: 0,
    summonRow: null,
    element: 0,
    weaponType: 0,
    names: [],
    forte: [],
    tree: { skills: [], stats: { outer: '', inner: '' }, inherents: [] },
    damageTypes: [],
    autoSequence: 0,
    defaultWeapon: 0,
    signatureWeapon: null,
  }
}

/** One rotation row, then a "↳" sub-row per side skill it set off. */
function RowGroup({ rows, index, team, timeline, edit, onChange }: GroupProps) {
  const row = rows[index]
  if (row === undefined) {
    return null
  }
  const member = memberOf(team, row.character) ?? missing(row.character)
  const casts = castsOfRow(timeline, index)
  const host = swapHostOf(rows, index, team)
  return (
    <>
      <RotationRow
        row={row}
        index={index}
        casts={casts}
        stops={timeline?.stops ?? []}
        hits={hitsOfRow(timeline, index)}
        errors={errorsOfRow(timeline, index)}
        warnings={warningsOfRow(timeline, index)}
        swap={swapOf(rows, index, timeline, host)}
        swapFrame={rows[host]?.swapFrame ?? null}
        onSwap={(frame) => onChange(withSwapFrame(rows, index, team, frame), `swap ${index}`)}
        cancel={cancelOf(rows, index, timeline, nextAfter(rows, index, team))}
        echoCut={host === index ? null : echoCutOf(index, host, timeline)}
        cancelOptions={timeline?.cancels?.[index] ?? []}
        member={member}
        team={team}
        onSet={(next, key) =>
          onChange(
            rows.map((one, at) => (at === index ? next : one)),
            key,
          )
        }
        onRemove={() => onChange(rows.filter((_, at) => at !== index))}
        forte={forteOfRow(timeline, member, casts)}
        timeline={timeline}
        edit={edit}
      />
      {subRowsOf(timeline, index).map((sub) => (
        <RotationSubRow key={sub.label} label={sub.label} hits={sub.hits} character={member} />
      ))}
    </>
  )
}

export function RotationTable({ rows, team, timeline, onChange, onUndo, onRedo }: Props) {
  const table = useTableEdit(rows, onChange, { undo: onUndo, redo: onRedo })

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
      {rows.map((row, index) => (
        <RowGroup
          key={`${index} ${row.character} ${row.name}`}
          rows={rows}
          index={index}
          team={team}
          timeline={timeline}
          edit={table.edit(index)}
          onChange={table.apply}
        />
      ))}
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
