import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { EchoSet } from '@/lib/echo/echoSet'
import type { StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { Button, confirmDialog, copyEchoes, EmptyNote, pasteEchoes, Tab, TabList } from '@/ui'
import { SetCard } from './SetCard'
import type { EchoSetsState } from './useEchoSets'
import type { PageState } from './usePageState'

type Props = {
  character: RosterCharacter
  sets: StoredEchoSet[]
  state: EchoSetsState
  options: EchoOptions
  page: PageState
  onNew: (slots?: EchoSet, mainEcho?: number | null) => Promise<void>
}

/**
 * v1's crumb: back to every character (small mono caps), the character's name in its color, then New set and Paste
 * set at the right, over a rule.
 */
function Header({
  character,
  color,
  options,
  page,
  onNew,
}: Pick<Props, 'character' | 'options' | 'page' | 'onNew'> & { color: string }) {
  return (
    <div className="eset-crumb">
      <button type="button" className="eset-crumb-back" onClick={() => page.pick(null)}>
        ← All characters
      </button>
      <h2 className="eset-crumb-name" style={{ color }}>
        {character.name}
      </h2>
      <span className="eset-crumb-actions">
        <Button label="New set" size="sm" variant="primary" onClick={() => void onNew()} />
        <Button
          label="Paste set"
          size="sm"
          tooltip="A new set from echoes on the clipboard"
          onClick={() => void pasteEchoes(options, (slots, main) => void onNew(slots, main))}
        />
      </span>
    </div>
  )
}

/** v1's source tabs and their hint: only the system sets exist until there are users. */
function Source({ count }: { count: number }) {
  return (
    <>
      <TabList value="system" onChange={() => undefined} size="sm">
        <Tab value="system" label={`System ${count}`} />
      </TabList>
      <p className="eset-hint">Shared reference builds: everyone can use these.</p>
    </>
  )
}

/** One character's echo sets as cards, New set and Paste set above them (v1's), back to every character. */
export function CharacterSets({ character, sets, state, options, page, onNew }: Props) {
  const color = character.color ?? 'var(--accent)'
  const remove = async (set: StoredEchoSet) => {
    const sure = await confirmDialog({
      title: `Delete ${set.name}?`,
      message: 'Rotations tied to it keep their echoes.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (sure) {
      await state.remove(set)
    }
  }
  return (
    <section className="eset-character">
      <Source count={sets.length} />
      <Header character={character} color={color} options={options} page={page} onNew={onNew} />
      {sets.length === 0 && <EmptyNote>{character.name} has no echo sets yet.</EmptyNote>}
      <div className="eset-rows">
        {sets.map((set) => {
          const draft = state.draft(set)
          return (
            <SetCard
              key={set.id}
              set={set}
              draft={draft}
              dirty={state.dirty(set.id)}
              options={options}
              color={color}
              open={page.isOpen(set.id)}
              onToggle={() => page.toggle(set.id)}
              onEdit={(next) => state.edit(set.id, next)}
              onSave={() => void state.save(set)}
              onCopy={() => void copyEchoes(draft.slots, draft.mainEcho)}
              onPaste={() =>
                void pasteEchoes(options, (slots, main) =>
                  state.edit(set.id, { ...draft, slots, mainEcho: main }),
                )
              }
              onDelete={() => void remove(set)}
            />
          )
        })}
      </div>
    </section>
  )
}
