import type { CSSProperties } from 'react'
import type { Member } from '../simTeam'

type Props = { value: Member; team: Member[]; onPick: (id: number) => void }

/**
 * v1's character cell (`_acSelect`, `rot-char-select`): a plain select of the team, nothing to type, each entry
 * edged in its character's color. A row for someone off the team keeps them as the selected entry.
 */
export function CharacterCell({ value, team, onPick }: Props) {
  const options = team.some((member) => member.id === value.id) ? team : [value, ...team]

  return (
    <div className="rot-td rot-col-char">
      <select
        className="rot-ac-input ac-select rot-char-select"
        aria-label="Character"
        value={String(value.id)}
        onChange={(event) => onPick(Number(event.target.value))}
      >
        {options.map((member) => (
          <option
            key={member.id}
            value={String(member.id)}
            style={{ '--opt-color': member.color } as CSSProperties}
          >
            {member.label}
          </option>
        ))}
      </select>
    </div>
  )
}
