import { useMemo } from 'react'
import { RowPick } from './RowPick'

type Props = {
  value: string | null
  names: string[]
  placeholder?: string
  onPick: (name: string) => void
  onEnter?: (shift: boolean) => void
}

/** v1's skill list is at least this wide (sim/dropdowns.js `_openDrop`). */
const SKILL_LIST_WIDTH = 260

/** The row's skill: v1's autocomplete over what the row's character can cast. */
export function SkillCell({ value, names, placeholder, onPick, onEnter }: Props) {
  const options = useMemo(() => names.map((name) => ({ id: name, label: name })), [names])

  return (
    <div className="rot-td rot-col-skill">
      <RowPick
        value={value === null ? null : { id: value, label: value }}
        options={options}
        placeholder={placeholder ?? '—'}
        minWidth={SKILL_LIST_WIDTH}
        onPick={onPick}
        {...(onEnter === undefined ? {} : { onEnter })}
      />
    </div>
  )
}
