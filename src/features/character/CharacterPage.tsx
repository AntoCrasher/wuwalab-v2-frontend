import type { CSSProperties } from 'react'
import { useParams } from 'react-router-dom'
import type { CharacterFrames } from '@/lib/frameTypes'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { EmptyNote, LoadGate, useJson, useTerm } from '@/ui'
import { useFrameMode } from './frames/frameMode'
import { CharacterHeader } from './CharacterHeader'
import { FrameTable } from './frames/FrameTable'
import './character.css'

type Props = { character: RosterCharacter; forms: RosterCharacter[] }

/** An implemented character: the header counts the abilities its frame data lists (swap-in versions apart). */
function Implemented({ character, forms }: Props) {
  const [, , query] = useFrameMode()
  const loaded = useJson<CharacterFrames>(`/api/characters/${character.id}/frames${query}`)
  const count =
    loaded.state === 'ready'
      ? loaded.data.abilities.filter((ability) => ability.linked !== true).length
      : null
  const element = useTerm('element', character.element)
  return (
    <div style={{ '--cc': character.color ?? element?.color ?? 'var(--accent)' } as CSSProperties}>
      <CharacterHeader character={character} forms={forms} abilities={count} />
      <LoadGate loaded={loaded}>{(frames) => <FrameTable frames={frames} character={character} />}</LoadGate>
    </div>
  )
}

/** A character's page: its banner and stats, then the frame data of every ability (`FrameTable`). */
export function CharacterPage() {
  const id = Number(useParams().id)
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <div className="ch-page">
      <LoadGate loaded={roster}>
        {(all) => {
          const character = all.find((one) => one.id === id)
          if (character === undefined) {
            return <EmptyNote>There is no character {id}.</EmptyNote>
          }
          // a Rover element's two forms, female first
          const forms = character.name.startsWith('Rover')
            ? all
                .filter((one) => one.name === character.name && one.implemented)
                .sort((a, b) => Number(b.folder.includes('Nv')) - Number(a.folder.includes('Nv')))
            : []
          return character.implemented ? (
            <Implemented key={id} character={character} forms={forms} />
          ) : (
            <CharacterHeader character={character} forms={forms} abilities={null} />
          )
        }}
      </LoadGate>
    </div>
  )
}
