import { useState, type CSSProperties } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import { CharacterCell } from './CharacterCell'
import { ForteCell } from './ForteCell'
import { HitsCell } from './HitsCell'
import { ResourceCells } from './ResourceCells'
import { RowTiming } from './RowTiming'
import { memberOf, type Member } from '../simTeam'
import { SkillCell } from './SkillCell'
import { withCut } from './rowEdits'
import type { RowEdit } from './useTableEdit'

type Props = {
  rows: SimRow[]
  team: Member[]
  onChange: (rows: SimRow[]) => void
  /** Enter in its skill box: the table moves on to the new empty row */
  onEnter: () => void
  /** the table's editing for this row: its number selects (Shift+click) and drags it up as a new empty row */
  edit: RowEdit
}

/** The row's swap and cancel columns: blank, nothing to type until the row has an ability. */
const BLANK = ['rot-col-swap', 'rot-col-cancel', 'rot-col-canceltype', 'rot-col-edit']

/**
 * v1's last row: empty, for the character of the row above. Picking a character only sets this row's; nothing swaps
 * until a skill is picked, which adds the row (a swap first when the character is not the one on field).
 */
export function EmptyRow({ rows, team, onChange, onEnter, edit }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const id = picked ?? rows.at(-1)?.character ?? team[0]?.id
  const member = id === undefined ? undefined : (memberOf(team, id) ?? team[0])
  if (member === undefined) {
    return null
  }
  return (
    <div
      className={`rot-row rot-row--empty ${edit.className}`}
      style={{ '--char-color': member.color } as CSSProperties}
      data-row={rows.length}
      data-empty
    >
      <div className="rot-td rot-col-num" {...edit.handle} onClick={(event) => edit.onNumber(event.shiftKey)}>
        {rows.length + 1}
      </div>
      <CharacterCell value={member} team={team} onPick={setPicked} />
      <SkillCell
        key={member.id}
        index={rows.length}
        character={member.id}
        value={null}
        names={member.names}
        onPick={(ability, cut) => {
          const row: SimRow = {
            character: member.id,
            ability,
            swapFrame: null,
            cancelFrame: null,
            cancelType: null,
          }
          onChange(withCut([...rows, row], rows.length, row, cut))
        }}
        onEnter={onEnter}
      />
      {BLANK.map((column) => (
        <div key={column} className={`rot-td ${column}`} />
      ))}
      {/* the columns after them as a row with no cast shows them, so the dashes line up */}
      <RowTiming casts={[]} stops={[]} start={null} />
      <HitsCell hits={[]} character={member} name="" />
      <ResourceCells held={null} offTune={null} />
      <ForteCell gauges={null} character={member} />
      <div className="rot-td rot-col-remove" />
    </div>
  )
}
