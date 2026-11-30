import type { CharacterFrames } from '@/lib/frameTypes'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { AdminBack, AdminPage, LoadGate, PageHeader } from '@/ui'
import { CharacterColor, CharacterRows } from './adminShared'
import { useKeptJson } from './useKeptJson'
import { FrameTable } from './frames/FrameTable'
import './character.css'

/** One character's frame data with each ability's settings; a change or a resimulate refetches it. */
function CharacterAbilities({ character }: { character: RosterCharacter }) {
  const { loaded, data, refetch } = useKeptJson<CharacterFrames>(`/api/admin/ability-page/${character.id}`)
  return (
    <CharacterColor character={character}>
      {data === null ? (
        <LoadGate loaded={loaded}>{() => null}</LoadGate>
      ) : (
        <FrameTable
          frames={data}
          character={character}
          admin={{ characterId: character.id, abilities: data.abilities, onChanged: refetch }}
        />
      )}
    </CharacterColor>
  )
}

/**
 * The character page's frame data as the admin sets it up (apart from the Character Editor's game data): each
 * ability hidden or shown, its section and place, the abilities played before it, and resimulating it.
 */
export function AdminAbilitiesPage() {
  return (
    <AdminPage>
      <AdminBack to="/admin" label="Admin" />
      <PageHeader kicker="Admin" title="Character Abilities">
        How each character page lists and measures its abilities. Open one to hide it, give it a section, move
        it, or play other abilities before it.
      </PageHeader>
      <CharacterRows>
        {(character) => <CharacterAbilities key={character.id} character={character} />}
      </CharacterRows>
    </AdminPage>
  )
}
