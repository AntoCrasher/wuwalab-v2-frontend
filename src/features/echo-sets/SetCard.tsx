import { useState } from 'react'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import { fitMain } from '@/lib/echo/echoSet'
import { costTag, type StoredEchoSet } from '@/lib/echo/echoSetApi'
import { Badge, Button, ChoiceList, EchoSetEditor, EditorCard, TextInput } from '@/ui'
import { SetRotations } from './SetRotations'
import type { Draft } from './useEchoSets'

type Props = {
  set: StoredEchoSet
  draft: Draft
  dirty: boolean
  options: EchoOptions
  color: string
  open: boolean
  onToggle: () => void
  onEdit: (draft: Draft) => void
  onSave: () => void
  onCopy: () => void
  onPaste: () => void
  onDelete: () => void
}

type MainProps = { draft: Draft; options: EchoOptions; onEdit: (draft: Draft) => void; onClose: () => void }

/** The main echo's list: the echoes of the first echo's cost in its sonata (with none set, every echo). */
function MainList({ draft, options, onEdit, onClose }: MainProps) {
  const first = draft.slots[0] ?? null
  const echoes = options.echoes.filter(
    (one) => first === null || (one.cost === first.cost && one.sonatas.includes(first.sonata)),
  )
  const items = echoes.map((one) => ({ id: one.id, label: one.name, icon: one.headIcon }))
  const pick = (id: number) => {
    onEdit({
      ...draft,
      mainEcho: id,
      slots:
        fitMain(
          draft.slots,
          options.echoes.find((one) => one.id === id),
          options,
        ) ?? draft.slots,
    })
    onClose()
  }
  return (
    <ChoiceList title="Main echoes" items={items} current={draft.mainEcho} onPick={pick} onClose={onClose} />
  )
}

type Actions = Pick<Props, 'onSave' | 'onCopy' | 'onPaste' | 'onDelete'> & {
  dirty: boolean
  onRotations: () => void
}

/** A set's actions, as v1's card: Save (only with edits to keep), Copy, Rotations, Paste, Delete. */
function SetActions({ dirty, onSave, onCopy, onRotations, onPaste, onDelete }: Actions) {
  return (
    <span className="eset-actions">
      <Button
        label="Save"
        size="sm"
        variant={dirty ? 'primary' : 'ghost'}
        isDisabled={!dirty}
        onClick={onSave}
      />
      <Button label="Copy" size="sm" variant="ghost" tooltip="Copy these echoes" onClick={onCopy} />
      <Button
        label="Rotations"
        size="sm"
        variant="ghost"
        tooltip="The rotations that use this set"
        onClick={onRotations}
      />
      <Button
        label="Paste"
        size="sm"
        variant="ghost"
        tooltip="Paste echoes into this set"
        onClick={onPaste}
      />
      <Button label="Delete" size="sm" variant="ghost" onClick={onDelete} />
    </span>
  )
}

/** The card's top: the set's name and notes, and its actions. */
function SetFields({ draft, onEdit, ...actions }: Actions & Pick<Props, 'draft' | 'onEdit'>) {
  return (
    <div className="eset-top">
      <TextInput
        label="Name"
        size="sm"
        width="240px"
        value={draft.name}
        onChange={(name: string) => onEdit({ ...draft, name })}
      />
      <TextInput
        label="Notes"
        size="sm"
        width="100%"
        value={draft.notes}
        onChange={(notes: string) => onEdit({ ...draft, notes })}
      />
      <SetActions {...actions} />
    </div>
  )
}

/**
 * v1's echo set card: its name, notes and cost layout as a tag; open, the fields, the actions and the editor. The
 * editor sits in a positioned box, so its lists open under this set, as wide as it.
 */
export function SetCard({ set, draft, dirty, options, color, open, onToggle, onEdit, ...actions }: Props) {
  const [picking, setPicking] = useState(false)
  const [rotations, setRotations] = useState(false)
  const main = options.echoes.find((one) => one.id === draft.mainEcho)
  const tags = (
    <>
      {draft.notes !== '' && <span className="eset-notes">{draft.notes}</span>}
      <Badge label={costTag(draft.slots)} />
    </>
  )
  return (
    <EditorCard
      color={color}
      name={draft.name}
      tags={tags}
      count={dirty ? 'Unsaved' : ''}
      open={open}
      onToggle={onToggle}
    >
      <SetFields
        draft={draft}
        dirty={dirty}
        onEdit={onEdit}
        {...actions}
        onRotations={() => setRotations(!rotations)}
      />
      {rotations && <SetRotations id={set.id} />}
      <div className="eset-editor">
        <EchoSetEditor
          set={draft.slots}
          options={options}
          color={color}
          main={{
            name: main?.name ?? null,
            icon: main?.headIcon ?? null,
            picking,
            onPicking: () => setPicking(!picking),
          }}
          onChange={(slots) => onEdit({ ...draft, slots })}
        />
        {picking && (
          <MainList draft={draft} options={options} onEdit={onEdit} onClose={() => setPicking(false)} />
        )}
      </div>
    </EditorCard>
  )
}
