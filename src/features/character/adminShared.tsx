import { type CSSProperties, type ReactNode } from 'react'
import type { RosterCharacter } from '@/lib/rosterTypes'
import {
  BodySizeBadge,
  CharacterIcon,
  EditorCard,
  EditorList,
  EditorSlot,
  EmptyNote,
  GenderBadge,
  LoadGate,
  TermBadge,
  useJson,
  useTerm,
  useUrlParam,
} from '@/ui'

/** The character's color as `--cc`: its own, else its element's. */
export function CharacterColor({ character, children }: { character: RosterCharacter; children: ReactNode }) {
  const element = useTerm('element', character.element)
  return (
    <div style={{ '--cc': character.color ?? element?.color ?? 'var(--accent)' } as CSSProperties}>
      {children}
    </div>
  )
}

type RowProps = { character: RosterCharacter; open: boolean; onToggle: () => void; children: ReactNode }

/**
 * One character's row, as the Character Editor draws one (its name, then its sex, body size, element and weapon): open,
 * it holds the page's part for that character.
 */
function CharacterRow({ character, open, onToggle, children }: RowProps) {
  const element = useTerm('element', character.element)
  const name = character.name
  return (
    <EditorCard
      color={character.color ?? element?.color ?? 'var(--accent)'}
      name={name}
      icon={<CharacterIcon icon={character.headIcon} name={name} size={22} bare />}
      tags={
        <>
          {character.bodyType !== null && (
            <>
              <GenderBadge bodyType={character.bodyType} />
              <BodySizeBadge bodyType={character.bodyType} />
            </>
          )}
          <EditorSlot kind="attr">
            <TermBadge list="element" id={character.element} />
          </EditorSlot>
          <EditorSlot kind="weapon">
            <TermBadge list="weapon_type" id={character.weaponType} />
          </EditorSlot>
        </>
      }
      count={character.id}
      open={open}
      onToggle={onToggle}
    >
      {children}
    </EditorCard>
  )
}

/**
 * A row per implemented character (Rovers by form), in the Character Editor's order (by id); the open one is in the link
 * (`?c=`) and `children` draws its part.
 */
export function CharacterRows({ children }: { children: (character: RosterCharacter) => ReactNode }) {
  const roster = useJson<RosterCharacter[]>('/api/characters')
  const [open, setOpen] = useUrlParam<string>('c', '')
  return (
    <LoadGate loaded={roster}>
      {(all) => {
        const implemented = all.filter((one) => one.implemented).sort((a, b) => a.id - b.id)
        if (implemented.length === 0) {
          return <EmptyNote>No character is implemented yet.</EmptyNote>
        }
        return (
          <EditorList>
            {implemented.map((one) => (
              <CharacterRow
                key={one.id}
                character={one}
                open={open === String(one.id)}
                onToggle={() => setOpen(open === String(one.id) ? '' : String(one.id))}
              >
                {children(one)}
              </CharacterRow>
            ))}
          </EditorList>
        )
      }}
    </LoadGate>
  )
}
