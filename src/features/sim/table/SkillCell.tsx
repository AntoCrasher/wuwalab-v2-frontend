import { useMemo } from 'react'
import { RowPick } from './RowPick'
import { useRowNames } from './rowOptions'

type Props = {
  /** the row's place and character: the list is what the engine can start there (`useRowNames`) */
  index: number
  character: number
  value: string | null
  names: string[]
  placeholder?: string
  onPick: (name: string) => void
  onEnter?: (shift: boolean) => void
}

/** v1's skill list is at least this wide (sim/dropdowns.js `_openDrop`). */
const SKILL_LIST_WIDTH = 260

/** The row's skill: v1's autocomplete over what the row's character can cast there. */
export function SkillCell({ index, character, value, names, placeholder, onPick, onEnter }: Props) {
  const { shown, load, loading } = useRowNames(index, character, names, value)
  const options = useMemo(() => shown.map((name) => ({ id: name, label: name })), [shown])

  return (
    <div className="rot-td rot-col-skill">
      <RowPick
        value={value === null ? null : { id: value, label: value }}
        options={options}
        placeholder={placeholder ?? '—'}
        minWidth={SKILL_LIST_WIDTH}
        onPick={onPick}
        onOpen={load}
        loading={loading}
        {...(onEnter === undefined ? {} : { onEnter })}
      />
    </div>
  )
}
