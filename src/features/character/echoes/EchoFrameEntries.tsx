import { useEffect, useState } from 'react'
import { getJson, sendJson } from '@/lib/api'
import type { EchoFrameEdit, EchoFrameEntry } from '@/lib/echoFrameTypes'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { Button, EmptyNote, Select, toastError } from '@/ui'
import { EchoFrameRow } from './EchoFrameRow'
import './echoFrames.css'

/** the entries' columns, as `EchoFrameRow` lays a line out */
const HEADS = ['Skill', 'Name on the page', 'Played after', 'Starts with', '', 'Simulated', '', '']

const failed = (what: string) => (failure: unknown) => toastError(what, failure)

/** The echo's frame entries, reloaded after each change. */
function useEntries(echoId: number) {
  const url = `/api/admin/echoes/${echoId}/frame-entries`
  const [entries, setEntries] = useState<EchoFrameEntry[] | null>(null)
  const load = () => {
    getJson<EchoFrameEntry[]>(url).then(setEntries).catch(failed('Could not load the frame entries'))
  }
  useEffect(load, [url])
  return { url, entries, load }
}

/** Adds an entry for one of the echo's skills. */
function AddEntry({ echo, onAdd }: { echo: SimEcho; onAdd: (skill: number) => void }) {
  const [skill, setSkill] = useState(String(echo.skill))
  return (
    <div className="echo-frame-add">
      <Select
        label="Skill of the new entry"
        isLabelHidden
        size="sm"
        options={echo.skills.map((one) => ({
          value: String(one.skill),
          label: `${one.skill} · ${one.label}`,
        }))}
        value={skill}
        onChange={setSkill}
      />
      <Button variant="ghost" size="sm" label="Add entry" onClick={() => onAdd(Number(skill))} />
    </div>
  )
}

/**
 * An echo's frame-data entries: what the echo's page lists for it. Each one plays a skill of the echo once, from the
 * state set here (from the air, with a gauge filled, after earlier stages), and Simulate stores the result.
 */
export function EchoFrameEntries({ echo, onChanged }: { echo: SimEcho; onChanged: () => void }) {
  const { url, entries, load: reload } = useEntries(echo.id)
  const load = () => {
    reload()
    onChanged()
  }
  const one = (id: number) => `/api/admin/echo-frame-entries/${id}`
  const save = (id: number, edit: EchoFrameEdit) => {
    sendJson('PUT', one(id), edit).then(load).catch(failed('Could not save the entry'))
  }
  const act = (method: 'POST' | 'DELETE', path: string, body: unknown, what: string) => {
    sendJson(method, path, body).then(load).catch(failed(what))
  }
  return (
    <div className="echo-frames">
      <div className="ce-label echo-frames-title">Frame data entries</div>
      {entries === null && <EmptyNote>Loading…</EmptyNote>}
      {entries?.length === 0 && (
        <EmptyNote>No entry yet: add one, or Resimulate all makes the default ones.</EmptyNote>
      )}
      {entries !== null && entries.length > 0 && (
        <div className="echo-frame-row echo-frame-head">
          {HEADS.map((head, index) => (
            <span key={`${index}-${head}`} className="ce-label">
              {head}
            </span>
          ))}
        </div>
      )}
      {entries?.map((entry) => (
        <EchoFrameRow
          key={entry.id}
          entry={entry}
          echo={echo}
          onSave={(edit) => save(entry.id, edit)}
          onSimulate={() => act('POST', `${one(entry.id)}/resimulate`, {}, 'Could not simulate the entry')}
          onDelete={() => act('DELETE', one(entry.id), undefined, 'Could not delete the entry')}
        />
      ))}
      <AddEntry echo={echo} onAdd={(skill) => act('POST', url, { skill }, 'Could not add the entry')} />
    </div>
  )
}
