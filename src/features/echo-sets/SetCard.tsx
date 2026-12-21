import { useState } from 'react'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import { fitMain } from '@/lib/echo/echoSet'
import { costTag, type StoredEchoSet } from '@/lib/echo/echoSetApi'
import { ChoiceList, EchoSetEditor, EditorCard, SetMainEcho, SetSonatas, Tooltip } from '@/ui'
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

type ActProps = { label: string; tip?: string; kind?: 'live' | 'danger'; off?: boolean; onClick: () => void }

/** One of the card's actions: text with a line under it, no box (v1's top bar). */
function Act({ label, tip, kind, off, onClick }: ActProps) {
  const button = (
    <button
      type="button"
      className={kind === undefined ? 'eset-act' : `eset-act is-${kind}`}
      disabled={off === true}
      onClick={onClick}
    >
      {label}
    </button>
  )
  return tip === undefined ? button : <Tooltip content={tip}>{button}</Tooltip>
}

/** A set's actions, as v1's card: Save (lit only with edits to keep), Copy, Rotations, Paste, Delete. */
function SetActions({ dirty, onSave, onCopy, onRotations, onPaste, onDelete }: Actions) {
  return (
    <span className="eset-top-actions">
      <Act label="Save" off={!dirty} onClick={onSave} {...(dirty ? { kind: 'live' as const } : {})} />
      <Act label="Copy" tip="Copy these echoes" onClick={onCopy} />
      <Act label="Rotations" tip="The rotations that use this set" onClick={onRotations} />
      <Act label="Paste" tip="Replace these echoes with the copied ones" onClick={onPaste} />
      <Act label="Delete" kind="danger" onClick={onDelete} />
    </span>
  )
}

/** The card's top: the set's name and notes as text with a line under them, and its actions (v1's top bar). */
function SetFields({ draft, onEdit, ...actions }: Actions & Pick<Props, 'draft' | 'onEdit'>) {
  return (
    <div className="eset-top">
      <label className="eset-field">
        <span className="eset-field-label">Name</span>
        <input
          className="eset-input eset-input-name"
          value={draft.name}
          onChange={(event) => onEdit({ ...draft, name: event.target.value })}
        />
      </label>
      <label className="eset-field eset-field-notes">
        <span className="eset-field-label">Notes</span>
        <input
          className="eset-input eset-input-notes"
          value={draft.notes}
          onChange={(event) => onEdit({ ...draft, notes: event.target.value })}
        />
      </label>
      <SetActions {...actions} />
    </div>
  )
}

/** After a set's name: its cost layout, then its sonatas. */
function HeadTags({ set, options }: { set: StoredEchoSet; options: EchoOptions }) {
  return (
    <>
      <span className="eset-costs">{costTag(set.slots)}</span>
      <SetSonatas set={set} options={options} />
    </>
  )
}

/** A set's right edge: Unsaved while it has edits, then its notes. */
function HeadSide({ draft, dirty }: { draft: Draft; dirty: boolean }) {
  return (
    <span className="eset-costs">
      {dirty && <span className="eset-unsaved">Unsaved</span>}
      {draft.notes !== '' && <span className="eset-note">{draft.notes}</span>}
    </span>
  )
}

/**
 * v1's echo set card: its main echo, name, cost layout and sonatas, its notes at the right; open, the fields, the actions and the editor. The
 * editor sits in a positioned box, so its lists open under this set, as wide as it.
 */
export function SetCard({ set, draft, dirty, options, color, open, onToggle, onEdit, ...actions }: Props) {
  const [picking, setPicking] = useState(false)
  const [rotations, setRotations] = useState(false)
  const main = options.echoes.find((one) => one.id === draft.mainEcho)
  const shown = { ...set, slots: draft.slots, mainEcho: draft.mainEcho }
  return (
    <EditorCard
      color={color}
      name={draft.name}
      icon={<SetMainEcho set={shown} options={options} size={22} />}
      tags={<HeadTags set={shown} options={options} />}
      count={<HeadSide draft={draft} dirty={dirty} />}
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
          clearable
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
