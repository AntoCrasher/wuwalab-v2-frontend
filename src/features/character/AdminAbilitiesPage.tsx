import { useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { CharacterFrames } from '@/lib/frameTypes'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { AdminBack, AdminPage, EmptyNote, LoadGate, PageHeader, Tab, TabList, useJson, useTerm } from '@/ui'
import { FrameTable } from './FrameTable'
import './character.css'

/**
 * One character's frame data with each ability's settings. A change or a resimulate refetches it, while the table
 * stays as it was (open rows and all) until the new data is in.
 */
function CharacterAbilities({ character }: { character: RosterCharacter }) {
  const [revision, setRevision] = useState(0)
  const loaded = useJson<CharacterFrames>(`/api/admin/ability-page/${character.id}?v=${revision}`)
  // the last data in, kept while a refetch loads (React's "adjust state while rendering")
  const [frames, setFrames] = useState<CharacterFrames | null>(null)
  if (loaded.state === 'ready' && loaded.data !== frames) {
    setFrames(loaded.data)
  }
  const element = useTerm('element', character.element)
  const onChanged = () => setRevision((was) => was + 1)
  return (
    <div style={{ '--cc': character.color ?? element?.color ?? 'var(--accent)' } as CSSProperties}>
      {frames === null ? (
        <LoadGate loaded={loaded}>{() => null}</LoadGate>
      ) : (
        <FrameTable
          frames={frames}
          character={character}
          admin={{ characterId: character.id, abilities: frames.abilities, onChanged }}
        />
      )}
    </div>
  )
}

/** A tab per implemented character (Rovers by form), the choice in the link. */
function Picker({ all }: { all: RosterCharacter[] }) {
  const [params, setParams] = useSearchParams()
  const implemented = all.filter((one) => one.implemented)
  const label = (one: RosterCharacter) =>
    one.name.startsWith('Rover') ? `${one.name} (${one.folder.includes('Nv') ? 'F' : 'M'})` : one.name
  const chosen = implemented.find((one) => String(one.id) === params.get('c')) ?? implemented[0]
  if (chosen === undefined) {
    return <EmptyNote>No character is implemented yet.</EmptyNote>
  }
  return (
    <>
      <TabList value={String(chosen.id)} onChange={(next) => setParams({ c: next }, { replace: true })}>
        {implemented.map((one) => (
          <Tab key={one.id} value={String(one.id)} label={label(one)} />
        ))}
      </TabList>
      <CharacterAbilities key={chosen.id} character={chosen} />
    </>
  )
}

/**
 * The character page's frame data as the admin sets it up (apart from the Character Editor's game data): each
 * ability hidden or shown, its section and place, the abilities played before it, and resimulating it.
 */
export function AdminAbilitiesPage() {
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <AdminPage>
      <AdminBack to="/admin" label="Admin" />
      <PageHeader kicker="Admin" title="Abilities">
        How each character page lists and measures its abilities. Open one to hide it, give it a section, move
        it, or play other abilities before it.
      </PageHeader>
      <LoadGate loaded={roster}>{(all) => <Picker all={all} />}</LoadGate>
    </AdminPage>
  )
}
