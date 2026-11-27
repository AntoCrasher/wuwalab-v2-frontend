import { useState, type ReactNode } from 'react'
import type { AdminCharacter } from '@/lib/adminTypes'
import { BodySizeBadge, Button, CharacterIcon, EditorCard, GenderBadge, Link, TermBadge, useTerm } from '@/ui'
import { AbilityLedger } from './abilities/AbilityLedger'
import { FightBuffs } from './buffs/FightBuffs'
import { CharacterForm } from './CharacterForm'

/** The theme's accent, for a character with no color of its own and no element color. */
const ACCENT = '#c9b178'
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

function Summary({
  character,
  folder,
  onEdit,
}: {
  character: AdminCharacter
  folder: string
  onEdit?: () => void
}) {
  const base = character.id === BASE_CHARACTER
  return (
    <div className="ce-summary">
      <Stat label="Id">{character.id}</Stat>
      <Stat label="Folder">{folder}</Stat>
      <Stat label="Body type">{base ? 'per character' : character.bodyType}</Stat>
      <Stat label="Snapshot">{character.snapshot}</Stat>
      <Stat label="Swap-in ground">
        {[character.swapInGround, character.swapInGroundAlt].filter((id) => id !== null).join(' / ') || '-'}
      </Stat>
      <Stat label="Swap-in air">{character.swapInAir ?? '-'}</Stat>
      <Stat label="Game data">
        <Link href={`/admin/game/${character.id}`}>skills</Link>
      </Stat>
      {onEdit !== undefined && (
        <span className="ce-summary-edit">
          <Button variant="ghost" size="sm" label="Edit character" onClick={onEdit} />
        </span>
      )}
    </div>
  )
}

function Tags({ character }: { character: AdminCharacter }) {
  return (
    <>
      <GenderBadge bodyType={character.bodyType} />
      <BodySizeBadge bodyType={character.bodyType} />
      <TermBadge list="element" id={character.element} />
      <TermBadge list="weapon_type" id={character.weaponType} />
    </>
  )
}

export function CharacterCard({
  character,
  onChanged,
}: {
  character: AdminCharacter
  onChanged: () => void
}) {
  const [editing, setEditing] = useState(false)
  const base = character.id === BASE_CHARACTER
  const folder = character.folder.split('/').at(-1) ?? character.folder
  const element = useTerm('element', character.element)
  const fallback = element?.color ?? ACCENT
  const name = base ? 'Base Character' : character.names.en || folder

  return (
    <EditorCard
      color={character.color ?? fallback}
      name={name}
      icon={base ? undefined : <CharacterIcon icon={character.headIcon} name={name} size={22} bare />}
      tags={base ? undefined : <Tags character={character} />}
      count={`${character.abilities.length} abilities`}
    >
      {editing ? (
        <CharacterForm
          character={character}
          fallbackColor={fallback}
          onSaved={() => {
            setEditing(false)
            onChanged()
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <Summary
          character={character}
          folder={folder}
          {...(base ? {} : { onEdit: () => setEditing(true) })}
        />
      )}
      <FightBuffs character={character} base={base} onSaved={onChanged} />
      <AbilityLedger characterId={character.id} abilities={character.abilities} onChanged={onChanged} />
    </EditorCard>
  )
}
