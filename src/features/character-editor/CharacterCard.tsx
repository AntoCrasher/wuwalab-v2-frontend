import type { ReactNode } from 'react'
import type { AdminCharacter } from '@/lib/adminTypes'
import { EditorCard, Link, TermBadge, useTerm } from '@/ui'
import { AbilityLedger } from './AbilityLedger'

const FALLBACK_COLOR = 'var(--accent)'
/** Owner of the shared skills (dash, dodge): every character plays its abilities with its own montages. */
const BASE_CHARACTER = 0

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="ce-stat">
      <span className="ce-label">{label}</span>
      <span className="ce-stat-v">{children}</span>
    </span>
  )
}

export function CharacterCard({
  character,
  onChanged,
}: {
  character: AdminCharacter
  onChanged: () => void
}) {
  const base = character.id === BASE_CHARACTER
  const folder = character.folder.split('/').at(-1) ?? character.folder
  const element = useTerm('element', character.element)

  return (
    <EditorCard
      color={element?.color ?? FALLBACK_COLOR}
      name={base ? 'Base Character' : folder}
      tags={
        base ? undefined : (
          <>
            <TermBadge list="element" id={character.element} />
            <TermBadge list="weapon_type" id={character.weaponType} />
          </>
        )
      }
      count={`${character.abilities.length} abilities`}
    >
      <div className="ce-summary">
        <Stat label="Id">{character.id}</Stat>
        <Stat label="Folder">{folder}</Stat>
        <Stat label="Body type">{base ? 'per character' : character.bodyType}</Stat>
        <Stat label="Snapshot">{character.snapshot}</Stat>
        <Stat label="Swap-in ground">{character.swapInGround ?? '-'}</Stat>
        <Stat label="Swap-in air">{character.swapInAir ?? '-'}</Stat>
        <Stat label="Game data">
          <Link href={`/admin/game/${character.id}`}>skills</Link>
        </Stat>
      </div>
      <AbilityLedger characterId={character.id} abilities={character.abilities} onChanged={onChanged} />
    </EditorCard>
  )
}
