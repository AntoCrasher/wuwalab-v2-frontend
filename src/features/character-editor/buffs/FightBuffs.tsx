import { useState } from 'react'
import type { AdminCharacter } from '@/lib/adminTypes'
import { sendJson } from '@/lib/api'
import { Button, GridText, HStack, toastError, toastSuccess } from '@/ui'
import { FightBuffList, type InherentPick } from './FightBuffList'
import './fightBuffs.css'

type Lists = {
  startBuffs: number[]
  entityStartBuffs: Record<string, number[]>
  inherentBuffs: Record<string, number[]>
}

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

/** Which inherent gives each fight buff (one inherent per buff), and moving a buff to another while editing. */
function inherentPick(
  character: AdminCharacter,
  given: Lists['inherentBuffs'],
  onGiven: ((given: Lists['inherentBuffs']) => void) | undefined,
): InherentPick {
  const of = (id: number) => {
    const found = Object.entries(given).find(([, ids]) => ids.includes(id))
    return found === undefined ? null : Number(found[0])
  }
  const onPick = (id: number, skill: number | null) => {
    const without = Object.fromEntries(
      Object.entries(given).map(([key, ids]) => [key, ids.filter((one) => one !== id)]),
    )
    onGiven?.(skill === null ? without : { ...without, [skill]: [...(without[String(skill)] ?? []), id] })
  }
  return { inherents: character.inherents, of, ...(onGiven === undefined ? {} : { onPick }) }
}

/** The fight buff list's inherent column: none for the base character, whose buffs no inherent gives. */
function inheritance(
  base: boolean,
  character: AdminCharacter,
  given: Lists['inherentBuffs'],
  edit: ((patch: Partial<Lists>) => void) | undefined,
): { inherent?: InherentPick } {
  return base
    ? {}
    : { inherent: inherentPick(character, given, edit && ((inherentBuffs) => edit({ inherentBuffs }))) }
}

type ButtonProps = { editing: boolean; onEdit: () => void; onSave: () => void; onCancel: () => void }

/** Edit, or Save and Cancel while editing. */
function EditButtons({ editing, onEdit, onSave, onCancel }: ButtonProps) {
  return (
    <HStack gap={2}>
      {editing ? (
        <>
          <Button variant="primary" size="sm" label="Save" onClick={onSave} />
          <Button variant="ghost" size="sm" label="Cancel" onClick={onCancel} />
        </>
      ) : (
        <Button variant="ghost" size="sm" label="Edit fight buffs" onClick={onEdit} />
      )}
    </HStack>
  )
}

/** The section's title: whose buffs, and how many (the entities' included). */
function titleOf(base: boolean, lists: Lists): string {
  const count =
    lists.startBuffs.length + Object.values(lists.entityStartBuffs).reduce((sum, ids) => sum + ids.length, 0)
  return `${base ? 'Fight buffs · every character' : 'Fight buffs'} · ${count}`
}

/** The section's title with its Show / Hide button (none while editing). */
function Header({ title, open, onToggle }: { title: string; open: boolean; onToggle?: () => void }) {
  return (
    <HStack gap={2}>
      <span className="ce-label">{title}</span>
      {onToggle && <Button variant="ghost" size="sm" label={open ? 'Hide' : 'Show'} onClick={onToggle} />}
    </HStack>
  )
}

type Props = { character: AdminCharacter; base: boolean; onSaved: () => void }

/**
 * The fight buffs the server gives the character from the start (CharacterInitInfo), its entities', and which of
 * them each inherent skill gives; the base character's go to every character. Saved on their own, so the base
 * character needs no name.
 */
export function FightBuffs({ character, base, onSaved }: Props) {
  const saved: Lists = {
    startBuffs: character.startBuffs,
    entityStartBuffs: character.entityStartBuffs,
    inherentBuffs: character.inherentBuffs,
  }
  const [draft, setDraft] = useState<Lists | null>(null)
  const shown = draft ?? saved
  const [open, setOpen] = useState(false)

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
  const toggle = draft === null ? { onToggle: () => setOpen(!open) } : {}
  const header = <Header title={titleOf(base, shown)} open={open} {...toggle} />
  if (!open && draft === null) {
    return <div className="fb-section">{header}</div>
  }
  return (
    <div className="fb-section">
      <div className="edit-field">
        {header}
        <FightBuffList
          ids={shown.startBuffs}
          {...(edit ? { onChange: (startBuffs: number[]) => edit({ startBuffs }) } : {})}
          {...inheritance(base, character, shown.inherentBuffs, edit)}
        />
      </div>
      <EntityLists
        lists={shown.entityStartBuffs}
        {...(edit
          ? { onChange: (entityStartBuffs: Lists['entityStartBuffs']) => edit({ entityStartBuffs }) }
          : {})}
      />
      <EditButtons
        editing={draft !== null}
        onEdit={() => setDraft(saved)}
        onSave={save}
        onCancel={() => setDraft(null)}
      />
    </div>
  )
}
