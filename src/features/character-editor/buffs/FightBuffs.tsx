import { useState } from 'react'
import type { AdminCharacter } from '@/lib/adminTypes'
import { sendJson } from '@/lib/api'
import { Button, GridText, HStack, toastError, toastSuccess } from '@/ui'
import { FightBuffList } from './FightBuffList'
import './fightBuffs.css'

type Lists = { startBuffs: number[]; entityStartBuffs: Record<string, number[]> }

/** a character's own entity, as its rows name it */
const ENTITY = /^custom\d+$/

/** Each entity's list under its name, and a field to add another entity. */
function EntityLists({
  lists,
  onChange,
}: {
  lists: Lists['entityStartBuffs']
  onChange?: (lists: Lists['entityStartBuffs']) => void
}) {
  const [entity, setEntity] = useState('')
  const name = entity.trim()
  const canAdd = ENTITY.test(name) && lists[name] === undefined
  return (
    <>
      {Object.entries(lists).map(([key, ids]) => (
        <div key={key} className="edit-field">
          <span className="ce-label">On {key}</span>
          <FightBuffList
            ids={ids}
            {...(onChange ? { onChange: (next: number[]) => onChange({ ...lists, [key]: next }) } : {})}
          />
        </div>
      ))}
      {onChange !== undefined && (
        <div className="fb-add">
          <GridText label="Entity" placeholder="custom1" value={entity} onChange={setEntity} />
          <Button
            variant="ghost"
            size="sm"
            label="Add entity"
            isDisabled={!canAdd}
            onClick={() => {
              onChange({ ...lists, [name]: [] })
              setEntity('')
            }}
          />
        </div>
      )}
    </>
  )
}

type Props = { character: AdminCharacter; base: boolean; onSaved: () => void }

/**
 * The fight buffs the server gives the character from the start (CharacterInitInfo), and its entities'; the base
 * character's go to every character. Saved on their own, so the base character needs no name.
 */
export function FightBuffs({ character, base, onSaved }: Props) {
  const saved: Lists = { startBuffs: character.startBuffs, entityStartBuffs: character.entityStartBuffs }
  const [draft, setDraft] = useState<Lists | null>(null)
  const shown = draft ?? saved

  function save() {
    sendJson('PUT', `/api/admin/characters/${character.id}/start-buffs`, draft)
      .then(() => {
        toastSuccess('Saved the fight buffs')
        setDraft(null)
        onSaved()
      })
      .catch((failure: unknown) => toastError('Could not save the fight buffs', failure))
  }

  const edit = draft === null ? undefined : (patch: Partial<Lists>) => setDraft({ ...draft, ...patch })
  return (
    <div className="fb-section">
      <div className="edit-field">
        <span className="ce-label">{base ? 'Fight buffs · every character' : 'Fight buffs'}</span>
        <FightBuffList
          ids={shown.startBuffs}
          {...(edit ? { onChange: (startBuffs: number[]) => edit({ startBuffs }) } : {})}
        />
      </div>
      <EntityLists
        lists={shown.entityStartBuffs}
        {...(edit
          ? { onChange: (entityStartBuffs: Lists['entityStartBuffs']) => edit({ entityStartBuffs }) }
          : {})}
      />
      <HStack gap={2}>
        {draft === null ? (
          <Button variant="ghost" size="sm" label="Edit fight buffs" onClick={() => setDraft(saved)} />
        ) : (
          <>
            <Button variant="primary" size="sm" label="Save" onClick={save} />
            <Button variant="ghost" size="sm" label="Cancel" onClick={() => setDraft(null)} />
          </>
        )}
      </HStack>
    </div>
  )
}
