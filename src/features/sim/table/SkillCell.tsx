import { useMemo } from 'react'
import { listLabels, type RowAbility, type RowName } from '@/lib/sim/rowNames'
import { RowPick } from './RowPick'
import { useRowNames } from './rowOptions'

type Props = {
  /** the row's place and character: the list is what the engine can start there (`useRowNames`) */
  index: number
  character: number
  /** what the row holds and its label (`rowLabel`) */
  value: { id: RowAbility; label: string } | null
  names: RowName[]
  placeholder?: string
  /** what tells the version the engine played from the shown name (`versionOf`); '' when it is the row's own */
  version?: string
  onPick: (ability: RowAbility) => void
  onEnter?: (shift: boolean) => void
}

/** v1's skill list is at least this wide (sim/dropdowns.js `_openDrop`). */
const SKILL_LIST_WIDTH = 260

/** The row's skill: v1's autocomplete over what the row's character can cast there. */
export function SkillCell({ index, character, value, names, placeholder, version, onPick, onEnter }: Props) {
  const { shown, load, loading } = useRowNames(index, character, names, value?.id ?? null)
  const options = useMemo(() => {
    const labels = listLabels(shown)
    return shown.map((one) => ({ id: String(one.id), label: labels.get(one.id) ?? one.name }))
  }, [shown])
  const byKey = useMemo(() => new Map(shown.map((one) => [String(one.id), one.id])), [shown])

  return (
    <div className="rot-td rot-col-skill">
      <RowPick
        value={value === null ? null : { id: String(value.id), label: value.label }}
        options={options}
        placeholder={placeholder ?? '—'}
        minWidth={SKILL_LIST_WIDTH}
        onPick={(key: string) => onPick(byKey.get(key) ?? key)}
        onOpen={load}
        loading={loading}
        {...(onEnter === undefined ? {} : { onEnter })}
      />
      {value !== null && version !== undefined && version !== '' && (
        // a hidden copy of the name puts the version right after it, where the box's own text ends
        <span className="rot-skill-version">
          <span className="rot-skill-ghost">{value.label}</span>
          <span>({version})</span>
        </span>
      )}
    </div>
  )
}
