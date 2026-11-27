import { useState, type CSSProperties } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import { CharacterCell } from './CharacterCell'
import { memberOf, type Member } from '../simTeam'
import { SkillCell } from './SkillCell'

type Props = {
  rows: SimRow[]
  team: Member[]
  onChange: (rows: SimRow[]) => void
  /** Enter in its skill box: the table moves on to the new empty row */
  onEnter: () => void
}

/** The row's swap and cancel columns: blank, nothing to type until the row has an ability. */
const BLANK = ['rot-col-swap', 'rot-col-cancel', 'rot-col-canceltype']

/** The columns after them, empty until the row has an ability: a dash each, as in v1. */
const EMPTY = ['rot-col-time', 'rot-col-length', 'rot-col-hits', 'rot-col-forte']

/**
 * v1's last row: empty, for the character of the row above. Picking a character only sets this row's; nothing swaps
 * until a skill is picked, which adds the row (a swap first when the character is not the one on field).
 */
export function EmptyRow({ rows, team, onChange, onEnter }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const id = picked ?? rows.at(-1)?.character ?? team[0]?.id
  const member = id === undefined ? undefined : (memberOf(team, id) ?? team[0])
  if (member === undefined) {
    return null
  }
  return (
    <div
      className="rot-row rot-row--empty"
      style={{ '--char-color': member.color } as CSSProperties}
      data-row={rows.length}
      data-empty
    >
      <div className="rot-td rot-col-num">{rows.length + 1}</div>
      <CharacterCell value={member} team={team} onPick={setPicked} />
      <SkillCell
        key={member.id}
        index={rows.length}
        character={member.id}
        value={null}
        names={member.names}
        onPick={(name) =>
          onChange([
            ...rows,
            { character: member.id, name, swapFrame: null, cancelFrame: null, cancelType: null },
          ])
        }
        onEnter={onEnter}
      />
      {BLANK.map((column) => (
        <div key={column} className={`rot-td ${column}`} />
      ))}
      {EMPTY.map((column) => (
        <div key={column} className={`rot-td ${column} rot-td--empty`}>
          —
        </div>
      ))}
      <div className="rot-td rot-col-remove" />
    </div>
  )
}
