import { useState } from 'react'
import { Button, GridText, Link, useBuffNames } from '@/ui'

type Props = {
  ids: number[]
  /** set while editing: each buff gets a remove button, and an id can be added */
  onChange?: (ids: number[]) => void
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
 * Buffs by id, each with its catalog name (dimmed id until it has one) and effect, linking to the buff catalog.
 * Editing adds a remove button to each and an id field under them.
 */
export function FightBuffList({ ids, onChange }: Props) {
  const names = useBuffNames()
  return (
    <div className="fb-list">
      {ids.map((id) => {
        const named = names[String(id)]
        return (
          <div key={id} className="fb-row">
            <Link href={`/admin/buffs?id=${id}`}>
              <span className={named === undefined ? 'fb-name is-unnamed' : 'fb-name'}>
                {named?.name ?? id}
              </span>
            </Link>
            <span className="fb-effect">{named?.effect ?? ''}</span>
            {onChange !== undefined && (
              <Button
                variant="ghost"
                size="sm"
                label="Remove"
                onClick={() => onChange(ids.filter((one) => one !== id))}
              />
            )}
          </div>
        )
      })}
      {ids.length === 0 && <span className="wl-mono-dim">none</span>}
      {onChange !== undefined && <AddBuff ids={ids} onChange={onChange} />}
    </div>
  )
}
