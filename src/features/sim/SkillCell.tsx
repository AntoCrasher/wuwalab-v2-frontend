import { useMemo } from 'react'
import { Typeahead, createStaticSource } from '@/ui'

type Item = { id: string; label: string }

type Props = { value: string | null; names: string[]; placeholder?: string; onPick: (name: string) => void }

/** Every skill while the box holds nothing typed (empty, or the cell's own skill); typing filters. */
function wholeListSource(items: Item[], value: string | null) {
  const filtered = createStaticSource<Item>(items)
  return {
    search: (query: string) => (query.trim() === '' || query === value ? items : filtered.search(query)),
    bootstrap: () => items,
  }
}

export function SkillCell({ value, names, placeholder, onPick }: Props) {
  const source = useMemo(
    () =>
      wholeListSource(
        names.map((name) => ({ id: name, label: name })),
        value,
      ),
    [names, value],
  )

  return (
    <div className="rot-td rot-col-skill">
      <Typeahead<Item>
        label="Skill"
        isLabelHidden
        size="sm"
        width="100%"
        searchSource={source}
        value={value === null ? null : { id: value, label: value }}
        onChange={(item) => item !== null && onPick(item.id)}
        hasEntriesOnFocus
        maxMenuItems={names.length}
        placeholder={placeholder ?? '—'}
      />
    </div>
  )
}
