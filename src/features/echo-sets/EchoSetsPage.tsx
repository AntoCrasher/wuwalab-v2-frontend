import type { EchoOptions } from '@/lib/echo/echoOptions'
import { EMPTY_SET } from '@/lib/echo/echoSet'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { LoadGate, SimPageTabs, useJson } from '@/ui'
import { CharacterGrid } from './CharacterGrid'
import { CharacterSets } from './CharacterSets'
import { SourceTabs } from './SourceTabs'
import { tilesOf } from './echoSetsFormat'
import { useEchoSets } from './useEchoSets'
import { usePageState } from './usePageState'
import './echoSets.css'

type BodyProps = { roster: RosterCharacter[]; options: EchoOptions }

/**
 * The grid of characters, or one character's sets; which is the link's (`character`: a place's id; the other body of a
 * Rover opens the same page). Sets are stored by place, so either Rover body lists the same ones.
 */
function EchoSetsBody({ roster, options }: BodyProps) {
  const state = useEchoSets()
  const page = usePageState()
  const tiles = tilesOf(roster)
  const place = roster.find((one) => one.id === page.character)?.position ?? page.character
  const character = tiles.find((one) => one.id === place) ?? null
  const sets = state.sets ?? []
  const counts = new Map<number, number>()
  sets.forEach((set) => counts.set(set.character, (counts.get(set.character) ?? 0) + 1))
  if (character === null) {
    return (
      <>
        <SourceTabs count={sets.length} />
        <CharacterGrid roster={tiles} counts={counts} onPick={page.pick} />
      </>
    )
  }
  return (
    <>
      <SourceTabs count={counts.get(character.id) ?? 0} />
      <CharacterSets
        character={character}
        sets={sets
          .filter((set) => set.character === character.id)
          .sort((a, b) => a.sortIndex - b.sortIndex || a.id - b.id)}
        state={state}
        options={options}
        page={page}
        onNew={async (slots = EMPTY_SET, mainEcho: number | null = null) => {
          const created = await state.create(character.id, `${character.name} set`, slots, mainEcho)
          if (created !== null) {
            page.toggle(created.id)
          }
        }}
      />
    </>
  )
}

/**
 * v1's Echo Sets page, the simulator's second tab: the system echo sets per character (no users yet), the characters
 * grouped as v1 groups them with each one's count; opening one lists its sets as cards with the sim's editor.
 */
export function EchoSetsPage() {
  const roster = useJson<RosterCharacter[]>('/api/characters')
  const options = useJson<EchoOptions>('/api/engine/echo-options')
  return (
    <div className="container hub-page">
      <SimPageTabs active="echo-sets" />
      <LoadGate loaded={roster}>
        {(characters) => (
          <LoadGate loaded={options}>
            {(choices) => <EchoSetsBody roster={characters} options={choices} />}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}
