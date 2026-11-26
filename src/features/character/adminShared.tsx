import { type CSSProperties, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { EmptyNote, LoadGate, Tab, TabList, useJson, useTerm } from '@/ui'

/** The character's color as `--cc`: its own, else its element's. */
export function CharacterColor({ character, children }: { character: RosterCharacter; children: ReactNode }) {
  const element = useTerm('element', character.element)
  return (
    <div style={{ '--cc': character.color ?? element?.color ?? 'var(--accent)' } as CSSProperties}>
      {children}
    </div>
  )
}

function Tabs({
  all,
  children,
}: {
  all: RosterCharacter[]
  children: (character: RosterCharacter) => ReactNode
}) {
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
      {children(chosen)}
    </>
  )
}

/** A tab per implemented character (Rovers by form), the choice in the link; `children` draws the chosen one. */
export function CharacterTabs({ children }: { children: (character: RosterCharacter) => ReactNode }) {
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return <LoadGate loaded={roster}>{(all) => <Tabs all={all}>{children}</Tabs>}</LoadGate>
}
