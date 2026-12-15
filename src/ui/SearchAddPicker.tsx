import { useMemo, useState, type KeyboardEvent } from 'react'
import { createStaticSource, Typeahead } from '@astryxdesign/core/Typeahead'
import { Chip } from './Chip'

type Item = { id: string; label: string; auxiliaryData?: number }

/** `keywords`: what it is also found by (a calcer's username). */
export type PickerOption = { value: string; label: string; count: number; keywords: string[] }

type Props = {
  label: string
  options: PickerOption[]
  picked: ReadonlySet<string>
  onToggle: (value: string) => void
  placeholder: string
  width: number
}

function PickedChips({ options, picked, onToggle }: Pick<Props, 'options' | 'picked' | 'onToggle'>) {
  return [...picked].map((value) => {
    const name = options.find((one) => one.value === value)?.label ?? value
    return (
      <Chip
        key={value}
        label={`${name} ✕`}
        tooltip={`Remove ${name}`}
        isOn
        onToggle={() => onToggle(value)}
      />
    )
  })
}

/** v1's SearchAddPicker: type, pick a suggestion, and it lands as a chip beside the box; ✕ or Backspace takes it off. */
export function SearchAddPicker({ label, options, picked, onToggle, placeholder, width }: Props) {
  const [query, setQuery] = useState('')
  const source = useMemo(() => {
    const keywords = new Map(options.map((one) => [one.value, one.keywords]))
    return createStaticSource<Item>(
      options
        .filter((one) => !picked.has(one.value))
        .map((one) => ({ id: one.value, label: one.label, auxiliaryData: one.count })),
      { keywords: (item) => keywords.get(item.id) ?? [] },
    )
  }, [options, picked])
  const last = [...picked].at(-1)
  const takeLast = (event: KeyboardEvent) => {
    if (event.key === 'Backspace' && query === '' && last !== undefined) {
      onToggle(last)
    }
  }
  return (
    <span className="gf-picker">
      <span style={{ width }}>
        <Typeahead<Item>
          label={label}
          isLabelHidden
          size="sm"
          placeholder={picked.size > 0 ? 'Add…' : placeholder}
          searchSource={source}
          value={null}
          onChange={(item) => item !== null && onToggle(item.id)}
          onChangeQuery={setQuery}
          onKeyDown={takeLast}
          hasEntriesOnFocus
          maxMenuItems={options.length}
          renderItem={(item) => (
            <span className="wl-calcer-option">
              <span>{item.label}</span>
              <span className="wl-chip-n">{item.auxiliaryData}</span>
            </span>
          )}
        />
      </span>
      <PickedChips options={options} picked={picked} onToggle={onToggle} />
    </span>
  )
}
