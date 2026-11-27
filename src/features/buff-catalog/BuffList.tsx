import type { BuffCharacter, BuffRow } from '@/lib/buffTypes'
import { GridSelect, SegmentedControl, SegmentedControlItem, TextInput } from '@/ui'
import type { Filter } from './useBuffCatalog'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unnamed', label: 'Unnamed' },
  { value: 'named', label: 'Named' },
  { value: 'suggested', label: 'In v1' },
]

type FilterProps = {
  query: string
  onQuery: (query: string) => void
  filter: Filter
  onFilter: (filter: Filter) => void
  character: number
  characters: BuffCharacter[]
  onCharacter: (character: number) => void
}

/** The search: by id or name, a filter, and a character's kit to narrow it to (a helper: any buff can be found). */
export function BuffFilters(props: FilterProps) {
  const options = [
    { value: '0', label: 'Any character' },
    ...props.characters.map((one) => ({
      value: String(one.id),
      label: `${one.name} · ${one.id} (${one.count})`,
    })),
  ]
  return (
    <>
      <TextInput
        label="Search buffs"
        isLabelHidden
        size="sm"
        width="100%"
        placeholder="Buff id or name"
        value={props.query}
        onChange={props.onQuery}
      />
      <GridSelect
        label="Character"
        value={String(props.character)}
        options={options}
        onChange={(value) => props.onCharacter(Number(value))}
      />
      <SegmentedControl
        label="Which buffs to show"
        size="sm"
        value={props.filter}
        onChange={(value) => props.onFilter(value as Filter)}
      >
        {FILTERS.map((one) => (
          <SegmentedControlItem key={one.value} value={one.value} label={one.label} />
        ))}
      </SegmentedControl>
    </>
  )
}

type RowsProps = { buffs: BuffRow[]; picked: number | null; onPick: (id: number) => void }

/** The buffs found: the id, the name (or v1's, dimmed), and the effect. */
export function BuffRows({ buffs, picked, onPick }: RowsProps) {
  return (
    <div className="bc-rows">
      {buffs.map((buff) => (
        <button
          key={buff.id}
          type="button"
          className={buff.id === picked ? 'bc-row is-picked' : 'bc-row'}
          onClick={() => onPick(buff.id)}
        >
          <span className="bc-id">{buff.id}</span>
          {buff.name === null ? (
            <span className="bc-unnamed">
              {buff.suggested === null ? 'unnamed' : `v1: ${buff.suggested}`}
            </span>
          ) : (
            <span className="bc-name">{buff.name}</span>
          )}
          {buff.effect !== '' && <span className="bc-effect">{buff.effect}</span>}
        </button>
      ))}
      {buffs.length === 0 && <span className="wl-mono-dim">No buff matches.</span>}
    </div>
  )
}
