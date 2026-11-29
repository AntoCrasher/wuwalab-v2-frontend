import { useEffect, useState } from 'react'
import { getJson, sendJson } from '@/lib/api'
import type { RosterEcho } from '@/lib/echoRosterTypes'
import { CharacterIcon, EmptyNote, GridSelect, TextInput, toastError, useTerms, useUrlParam } from '@/ui'
import './echoElements.css'

/** the choice that leaves the import's element */
const FOLLOW = ''

/** The roster, reloaded after each change. */
function useRoster() {
  const [echoes, setEchoes] = useState<RosterEcho[] | null>(null)
  const load = () => {
    getJson<RosterEcho[]>('/api/echoes')
      .then(setEchoes)
      .catch((failure: unknown) => toastError('Could not load the echoes', failure))
  }
  useEffect(load, [])
  return { echoes, load }
}

type RowProps = { echo: RosterEcho; names: Map<number, string>; onSet: (element: number | null) => void }

/** One echo: its icon, name, cost, and its element (the import's unless one is picked here). */
function ElementRow({ echo, names, onSet }: RowProps) {
  const imported = names.get(echo.importedElement) ?? String(echo.importedElement)
  const own = echo.element !== echo.importedElement
  const options = [
    { value: FOLLOW, label: `Import: ${imported}` },
    ...[...names].map(([id, name]) => ({ value: String(id), label: name })),
  ]
  return (
    <div className={own ? 'echo-element-row is-set' : 'echo-element-row'}>
      <CharacterIcon icon={echo.headIcon} name={echo.name} size={22} bare />
      <span className="echo-element-name">{echo.name}</span>
      <span className="echo-element-cost">{echo.cost} cost</span>
      <GridSelect
        label={`Element of ${echo.name}`}
        value={own ? String(echo.element) : FOLLOW}
        options={options}
        onChange={(value) => onSet(value === FOLLOW ? null : Number(value))}
      />
    </div>
  )
}

/**
 * Every echo of the game with its element. The import reads it from the echo's own damage rows; where that is wrong,
 * the element picked here replaces it (an import never touches the pick), on the Echoes page and everywhere else.
 */
export function EchoElements() {
  const { echoes, load } = useRoster()
  const [query, setQuery] = useUrlParam<string>('q', '')
  const { lists } = useTerms()
  const terms = lists.find((list) => list.list === 'element')?.terms ?? []
  const names = new Map(terms.map((term) => [term.id, term.name] as const))
  const set = (echo: RosterEcho, element: number | null) => {
    sendJson('PUT', `/api/admin/echoes/${echo.id}/element`, { element })
      .then(load)
      .catch((failure: unknown) => toastError('Could not save the element', failure))
  }
  const needle = query.trim().toLowerCase()
  const shown = (echoes ?? []).filter((echo) => needle === '' || echo.name.toLowerCase().includes(needle))
  return (
    <div className="echo-elements">
      <span className="echo-elements-filter">
        <TextInput
          label="Filter echoes"
          isLabelHidden
          placeholder="Filter echoes..."
          value={query}
          hasClear
          onChange={setQuery}
        />
      </span>
      {echoes === null && <EmptyNote>Loading…</EmptyNote>}
      {echoes !== null && shown.length === 0 && <EmptyNote>No echo matches that.</EmptyNote>}
      {shown.map((echo) => (
        <ElementRow key={echo.id} echo={echo} names={names} onSet={(element) => set(echo, element)} />
      ))}
    </div>
  )
}
