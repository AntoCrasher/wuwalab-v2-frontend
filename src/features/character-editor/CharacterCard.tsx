import { useState } from 'react'
import type { AdminCharacter } from '@/lib/adminTypes'
import {
  BodySizeBadge,
  Button,
  CharacterIcon,
  EditorCard,
  EditorSlot,
  GenderBadge,
  Link,
  TermBadge,
  useTerm,
  EditorStat,
} from '@/ui'
import { AbilityLedger } from './abilities/AbilityLedger'
import { FightBuffs } from './buffs/FightBuffs'
import { KitText } from './kit/KitText'
import { CharacterForm } from './CharacterForm'

/** The theme's accent, for a character with no color of its own and no element color. */
const ACCENT = '#c9b178'
/** Owner of the shared skills (dash, dodge): every character plays its abilities with its own montages. */
const BASE_CHARACTER = 0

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
      <EditorStat label="Id">{character.id}</EditorStat>
      <EditorStat label="Folder">{folder}</EditorStat>
      <EditorStat label="Body type">{base ? 'per character' : character.bodyType}</EditorStat>
      <EditorStat label="Snapshot">{character.snapshot}</EditorStat>
      <EditorStat label="Swap-in ground">
        {[character.swapInGround, character.swapInGroundAlt].filter((id) => id !== null).join(' / ') || '-'}
      </EditorStat>
      <EditorStat label="Swap-in air">{character.swapInAir ?? '-'}</EditorStat>
      <EditorStat label="Game data">
        <Link href={`/admin/game/${character.id}`}>skills</Link>
      </EditorStat>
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
      <EditorSlot kind="attr">
        <TermBadge list="element" id={character.element} />
      </EditorSlot>
      <EditorSlot kind="weapon">
        <TermBadge list="weapon_type" id={character.weaponType} />
      </EditorSlot>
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
      {!base && <KitText characterId={character.id} />}
      <AbilityLedger characterId={character.id} abilities={character.abilities} onChanged={onChanged} />
    </EditorCard>
  )
}
