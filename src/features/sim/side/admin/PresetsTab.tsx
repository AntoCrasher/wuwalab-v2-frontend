import { useContext, useState } from 'react'
import type { EchoOption, EchoOptions } from '@/lib/echo/echoOptions'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimRow } from '@/lib/sim/simTypes'
import {
  Button,
  CharacterIcon,
  confirmDialog,
  EmptyNote,
  TextInput,
  toastSuccess,
  useJson,
  useUrlParam,
} from '@/ui'
import { RowSelectionContext } from '../../rowSelection'
import type { Member } from '../../simTeam'
import { copyRows } from '../../table/rowClipboard'
import { PresetView } from './PresetView'
import { PresetGroups } from './PresetFolders'
import { matches, needsOf, usePeople, type Listed, type Need } from './presetGroups'
import { useRowPresets, type RowPreset } from './presetStore'
import './adminTab.css'

const NAME_MAX = 100

type Props = { rows: SimRow[]; team: Member[]; builds: Map<number, CharacterBuild> }

function Needs({ needs }: { needs: Need[] }) {
  return needs.map(({ key, text }) => (
    <span key={key} className="sim-preset-need">
      {text}
    </span>
  ))
}

type IconsProps = { who: Member[]; preset: RowPreset; echoes: EchoOption[] }

/** The preset's characters, a rule, then each one's echo in the same order (an empty box for one with no echo row). */
function PresetIcons({ who, preset, echoes }: IconsProps) {
  return (
    <span className="sim-preset-icons">
      {who.map((member) => (
        <CharacterIcon key={member.id} icon={member.icon} name={member.label} size={26} />
      ))}
      <span className="sim-preset-rule" aria-hidden="true" />
      {who.map((member) => {
        const echo = echoes.find((one) => one.id === preset.echoes[String(member.id)])
        return echo === undefined ? (
          <span key={member.id} className="sim-preset-noecho" aria-hidden="true" />
        ) : (
          <CharacterIcon key={member.id} icon={echo.headIcon ?? null} name={echo.name} size={26} bare />
        )
      })}
    </span>
  )
}

type LineProps = {
  preset: RowPreset
  team: Member[]
  echoes: EchoOption[]
  needs: Need[]
  onRename: (name: string) => void
  onOverwrite: (() => void) | null
  onDelete: () => void
}

/** A preset's name; a double click (or the pencil) turns it into a box: Enter keeps the new name, Escape the old. */
function PresetName({
  name,
  editing,
  onDone,
}: {
  name: string
  editing: boolean
  onDone: (name: string | null) => void
}) {
  const [draft, setDraft] = useState(name)
  if (!editing) {
    return (
      <span className="side-settings-name sim-preset-name" onDoubleClick={() => onDone(name)}>
        {name}
      </span>
    )
  }
  const keep = () => onDone(draft.trim() === '' || draft.trim() === name ? null : draft.trim())
  return (
    <TextInput
      label="Preset name"
      isLabelHidden
      size="sm"
      hasAutoFocus
      value={draft}
      onChange={(next) => setDraft(next.slice(0, NAME_MAX))}
      onEnter={keep}
      onKeyDown={(event) => event.key === 'Escape' && onDone(null)}
    />
  )
}

type ToolProps = {
  canLoad: boolean
  onLoad: () => void
  /** what its View dialog shows */
  view: { preset: RowPreset; team: Member[] }
  onEdit: () => void
  /** replaces its rows with the selected ones; null: no rows are selected */
  onOverwrite: (() => void) | null
  onDelete: () => void
}

function PresetTools({ canLoad, onLoad, view, onEdit, onOverwrite, onDelete }: ToolProps) {
  const [viewing, setViewing] = useState(false)
  return (
    <span className="side-settings-control sim-preset-tools">
      <Button label="Load" size="sm" onClick={onLoad} isDisabled={!canLoad} />
      <Button label="View" size="sm" variant="ghost" onClick={() => setViewing(true)} />
      {viewing && <PresetView {...view} onClose={() => setViewing(false)} />}
      <Button
        variant="ghost"
        size="sm"
        label="Overwrite with the selected rows"
        tooltip={
          onOverwrite === null ? 'Select rows to overwrite it with' : 'Overwrite with the selected rows'
        }
        isIconOnly
        icon="⤓"
        isDisabled={onOverwrite === null}
        onClick={() => onOverwrite?.()}
      />
      <Button
        variant="ghost"
        size="sm"
        label="Rename preset"
        tooltip="Rename preset"
        isIconOnly
        icon="✎"
        onClick={onEdit}
      />
      <Button
        variant="ghost"
        size="sm"
        label="Delete preset"
        tooltip="Delete preset"
        isIconOnly
        icon="✕"
        onClick={onDelete}
      />
    </span>
  )
}

/** One preset; `needs`: the main echoes its echo rows are of that the team does not wear (it cannot be pasted). */
function PresetLine({ preset, team, echoes, needs, onRename, onOverwrite, onDelete }: LineProps) {
  const [editing, setEditing] = useState(false)
  const who = preset.characters.flatMap((id) => team.find((member) => member.id === id) ?? [])
  const load = () => {
    copyRows(preset.rows)
    toastSuccess(`${preset.rows.length} rows copied: Ctrl+V pastes them`)
  }
  return (
    <div className="side-settings-row">
      <PresetIcons who={who} preset={preset} echoes={echoes} />
      <span className="side-settings-text sim-preset-text">
        <PresetName
          key={`${preset.name}:${editing}`}
          name={preset.name}
          editing={editing}
          onDone={(name) => {
            // from the plain name: a double click opens the box
            setEditing(!editing)
            if (editing && name !== null) {
              onRename(name)
            }
          }}
        />
        <span className="side-settings-hint">
          {who.map((member) => (
            <span key={member.id} style={{ color: member.color }}>
              {member.short}
            </span>
          ))}
          <span>
            {preset.rows.length} rows{preset.missing > 0 ? ` · ${preset.missing} gone` : ''}
          </span>
        </span>
        <Needs needs={needs} />
      </span>
      <PresetTools
        canLoad={preset.rows.length > 0 && needs.length === 0}
        onLoad={load}
        view={{ preset, team }}
        onEdit={() => setEditing(!editing)}
        onOverwrite={onOverwrite}
        onDelete={onDelete}
      />
    </div>
  )
}

/** The selected rows, saved under a name. */
function SavePreset({ picked, onSave }: { picked: SimRow[]; onSave: (name: string) => Promise<boolean> }) {
  const [name, setName] = useState('')
  const save = () => {
    void onSave(name.trim()).then((saved) => saved && setName(''))
  }
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Save the selection</h3>
      <div className="side-settings-row sim-preset-save">
        <TextInput
          label="Preset name"
          isLabelHidden
          size="sm"
          placeholder="Preset name"
          value={name}
          onChange={(next) => setName(next.slice(0, NAME_MAX))}
        />
        <Button
          label="Save"
          size="sm"
          onClick={save}
          isDisabled={picked.length === 0 || name.trim() === ''}
        />
      </div>
      <p className="sim-preset-note">
        {picked.length === 0
          ? 'Shift+click row numbers to select the rows to save.'
          : `${picked.length} rows selected.`}
      </p>
    </section>
  )
}

/** Asks before a preset's rows are replaced: there is no way back. */
function confirmOverwrite(preset: RowPreset, rows: number, overwrite: () => void) {
  void confirmDialog({
    title: `Overwrite "${preset.name}"?`,
    message: `Its ${preset.rows.length} rows are replaced by the ${rows} selected rows.`,
    confirmLabel: 'Overwrite',
  }).then((confirmed) => confirmed && overwrite())
}

type SearchProps = { query: string; onQuery: (query: string) => void; none: boolean }

/** The search over the presets, and the note when it (or the account) has none. */
function PresetSearch({ query, onQuery, none }: SearchProps) {
  return (
    <>
      <TextInput
        label="Search presets"
        isLabelHidden
        size="sm"
        placeholder="Search by name or character"
        value={query}
        onChange={onQuery}
      />
      {none && <EmptyNote>{query.trim() === '' ? 'No presets yet.' : 'No preset matches.'}</EmptyNote>}
    </>
  )
}

/** the two groups' heads: the presets this team can paste, then the rest */
const HEADS = ['Loadable', 'Not loadable']

/** The Admin tab's Presets: the selected rows saved under a name, and the account's presets this team can paste. */
export function RowPresets({ rows, team, builds }: Props) {
  const { range } = useContext(RowSelectionContext)
  const { presets, save, rename, overwrite, remove } = useRowPresets()
  const options = useJson<EchoOptions>('/api/engine/echo-options')
  const echoes = options.state === 'ready' ? options.data.echoes : []
  const picked =
    range === null ? [] : rows.slice(range.start, range.end + 1).filter((row) => row.ability !== null)
  const ids = team.map((member) => member.id)
  const people = usePeople(team)
  const fit = { team, people, builds, echoes }
  // the ones that can be pasted first, then the rest with what they need
  const [query, setQuery] = useUrlParam<string>('presets', '')
  const all = (presets ?? [])
    .filter((preset) => matches(preset, people, query.trim()))
    .map((preset) => ({ preset, needs: needsOf(preset, fit) }))
  const groups = [all.filter((one) => one.needs.length === 0), all.filter((one) => one.needs.length > 0)]
  const source = { team: ids, builds: Object.fromEntries(builds), rows: picked }
  const line = ({ preset, needs }: Listed) => (
    <PresetLine
      preset={preset}
      team={people}
      echoes={echoes}
      needs={needs}
      onRename={(name) => void rename(preset.id, name)}
      onOverwrite={
        picked.length === 0
          ? null
          : () => confirmOverwrite(preset, picked.length, () => void overwrite(preset.id, source))
      }
      onDelete={() => void remove(preset.id)}
    />
  )
  return (
    <div className="side-settings">
      <SavePreset picked={picked} onSave={(name) => save(name, source)} />
      <PresetSearch query={query} onQuery={setQuery} none={presets !== null && all.length === 0} />
      {groups.map((group, at) => (
        <PresetGroups
          key={HEADS[at]}
          head={HEADS[at] ?? ''}
          listed={group}
          people={people}
          line={line}
          startOpen={at === 0}
          allOpen={query.trim() !== ''}
        />
      ))}
    </div>
  )
}
