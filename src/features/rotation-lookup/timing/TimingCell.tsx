import { useRef, useState } from 'react'
import { Button, NumberInput } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import type { TimingField } from './timingFields'

type Props = {
  row: LookupRow
  field: TimingField
  /** this cell's change is being saved and run */
  saving: boolean
  /** another of the row's cells is */
  locked: boolean
  onSave: (value: number) => void
}

/** The box while it is edited: Enter or leaving it saves, Escape or a number out of range does not. */
function TimingInput({
  value,
  field,
  onDone,
}: {
  value: number
  field: TimingField
  onDone: (value: number) => void
}) {
  const [typed, setTyped] = useState<number | null>(value)
  // the box reports its number right before Enter or leaving it, in the same event: state would still hold the old one
  const latest = useRef<number | null>(value)
  const done = useRef(false)
  const finish = (next: number | null) => {
    if (!done.current) {
      done.current = true
      const fits = next !== null && Number.isInteger(next) && next >= 0 && next <= field.max
      onDone(fits ? next : value)
    }
  }
  return (
    <span onKeyDown={(event) => event.key === 'Escape' && finish(value)}>
      <NumberInput
        label={field.label}
        isLabelHidden
        size="sm"
        width={72}
        isIntegerOnly
        min={0}
        max={field.max}
        value={typed}
        hasAutoFocus
        onChange={(next) => {
          latest.current = next
          setTyped(next)
        }}
        onBlur={() => finish(latest.current)}
        onEnter={() => finish(latest.current)}
      />
    </span>
  )
}

/** One timing setting of a rotation: gold when it is not the default; a click edits it in place. */
export function TimingCell({ row, field, saving, locked, onSave }: Props) {
  const [editing, setEditing] = useState(false)
  const value = field.read(row.timing)
  if (editing) {
    return (
      <TimingInput
        value={value}
        field={field}
        onDone={(next) => {
          setEditing(false)
          if (next !== value) {
            onSave(next)
          }
        }}
      />
    )
  }
  return (
    <span className={value === field.standard ? 'lookup-timing' : 'lookup-timing is-off'}>
      <Button
        variant="ghost"
        size="sm"
        label={saving ? '…' : `${value}${field.unit}`}
        isDisabled={saving || locked}
        onClick={() => setEditing(true)}
      />
    </span>
  )
}
