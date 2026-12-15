import { useMemo } from 'react'
import { listLabels, type RowAbility, type RowName } from '@/lib/sim/rowNames'
import { TypeTag } from './CancelTypeCell'
import { RowPick, type Pending } from './RowPick'
import { useRowNames, type AskProgress } from './rowOptions'

type Props = {
  /** the row's place as the list opens, and its character: what the engine can start there (`useRowNames`) */
  indexOf: () => number
  character: number
  /** what the row holds and its label (`rowLabel`) */
  value: { id: RowAbility; label: string } | null
  names: RowName[]
  placeholder?: string
  /** what tells the version the engine played from the shown name (`versionOf`); '' when it is the row's own */
  version?: string
  /** the row's variant: its tag after the name */
  variant?: string | null
  onPick: (ability: RowAbility) => void
  onEnter?: (shift: boolean) => void
}

/** v1's skill list is at least this wide (sim/dropdowns.js `_openDrop`). */
const SKILL_LIST_WIDTH = 260

/** The check under way as the box reads it: every sim name, which are settled, and the ones found so far. */
function pendingOf(names: RowName[], progress: AskProgress | null): Pending | null {
  if (progress === null) {
    return null
  }
  const found = progress.found.map((one) => ({ id: String(one.id), label: one.name }))
  const settled = new Set([...progress.refused, ...progress.found.map((one) => one.name)])
  return { names: [...new Set(names.map((one) => one.name))], settled, found, first: progress.first }
}

/** The row's skill: v1's autocomplete over what the row's character can cast there. */
export function SkillCell(props: Props) {
  const {
    indexOf,
    character,
    value,
    names,
    placeholder,
    version = '',
    variant = null,
    onPick,
    onEnter,
  } = props
  const { shown, load, loading, progress } = useRowNames(indexOf, character, names, value?.id ?? null)
  const pending = useMemo(() => pendingOf(names, progress), [names, progress])
  const options = useMemo(() => {
    const labels = listLabels(shown)
    return shown.map((one) => ({ id: String(one.id), label: labels.get(one.id) ?? one.name }))
  }, [shown])
  const byKey = useMemo(
    () => new Map([...shown, ...(progress?.found ?? [])].map((one) => [String(one.id), one.id])),
    [shown, progress],
  )

  return (
    <div className="rot-td rot-col-skill">
      <RowPick
        value={value === null ? null : { id: String(value.id), label: value.label }}
        options={options}
        placeholder={placeholder ?? '—'}
        minWidth={SKILL_LIST_WIDTH}
        onPick={(key: string) => {
          const ability = byKey.get(key) ?? key
          onPick(ability)
        }}
        onOpen={load}
        loading={loading}
        pending={pending}
        {...(onEnter === undefined ? {} : { onEnter })}
      />
      {value !== null && (version !== '' || variant !== null) && (
        // a hidden copy of the name puts the version and the variant right after it, where the box's own text ends
        <span className="rot-skill-version">
          <span className="rot-skill-ghost">{value.label}</span>
          {version !== '' && <span>({version})</span>}
          {variant !== null && <TypeTag type={variant} />}
        </span>
      )}
    </div>
  )
}
