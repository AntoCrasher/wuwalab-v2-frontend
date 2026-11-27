import { useState } from 'react'
import { BuffIdRow, Button, GridSelect, GridText } from '@/ui'

/** Which inherent skill gives each buff (`CharacterProfile::$inherentBuffs`), and setting it while editing. */
export type InherentPick = {
  inherents: { skill: number; name: string }[]
  of: (id: number) => number | null
  onPick?: (id: number, skill: number | null) => void
}

type Props = {
  ids: number[]
  /** set while editing: each buff gets a remove button, and an id can be added */
  onChange?: (ids: number[]) => void
  /** the fight buffs' list: each buff's inherent skill, if one gives it */
  inherent?: InherentPick
}

const NONE = ''

/** The buff's inherent skill: its name, or a select of the character's inherents while editing. */
function InherentCell({ id, pick }: { id: number; pick: InherentPick }) {
  const skill = pick.of(id)
  if (pick.onPick === undefined) {
    const name = pick.inherents.find((one) => one.skill === skill)?.name
    return name === undefined ? null : <span className="wl-mono-dim">Inherent · {name}</span>
  }
  const options = [
    { value: NONE, label: 'No inherent' },
    ...pick.inherents.map((one) => ({ value: String(one.skill), label: one.name })),
  ]
  const onPick = pick.onPick
  return (
    <GridSelect
      label={`Inherent skill of buff ${id}`}
      value={skill === null ? NONE : String(skill)}
      options={options}
      onChange={(value) => onPick(id, value === NONE ? null : Number(value))}
    />
  )
}

/** A buff id typed in the add field, or null while it is not a whole number above 0. */
function parsed(text: string): number | null {
  const id = Number(text.trim())
  return Number.isInteger(id) && id > 0 ? id : null
}

/** An id field and its Add button; a repeat is ignored. */
function AddBuff({ ids, onChange }: { ids: number[]; onChange: (ids: number[]) => void }) {
  const [text, setText] = useState('')
  const id = parsed(text)
  const add = () => {
    if (id !== null && !ids.includes(id)) {
      onChange([...ids, id])
    }
    setText('')
  }
  return (
    <div className="fb-add">
      <GridText label="Buff id" placeholder="Buff id" value={text} onChange={setText} />
      <Button variant="ghost" size="sm" label="Add" isDisabled={id === null} onClick={add} />
    </div>
  )
}

/**
 * Buffs by id, each with its catalog name and effect when it has them, linking to the buff catalog (`BuffIdRow`), and
 * the inherent skill that gives it (the fight buffs). Editing adds a remove button to each and an id field under them.
 */
export function FightBuffList({ ids, onChange, inherent }: Props) {
  return (
    <div className="fb-list">
      {ids.map((id) => (
        <BuffIdRow
          key={id}
          id={id}
          action={
            <span className="fb-actions">
              {inherent !== undefined && <InherentCell id={id} pick={inherent} />}
              {onChange !== undefined && (
                <Button
                  variant="ghost"
                  size="sm"
                  label="Remove"
                  onClick={() => onChange(ids.filter((one) => one !== id))}
                />
              )}
            </span>
          }
        />
      ))}
      {ids.length === 0 && <span className="wl-mono-dim">none</span>}
      {onChange !== undefined && <AddBuff ids={ids} onChange={onChange} />}
    </div>
  )
}
