import { useState } from 'react'
import { Button, NumberInput } from '@/ui'
import type { TimingChange } from '../lookupApi'
import type { LookupRow } from '../lookupTypes'
import type { Cast } from '../shared/cast'
import { LookGroup } from '../shared/DialogParts'
import { RotationDialog } from '../shared/RotationDialog'
import { changesOf, TIMING_FIELDS } from './timingFields'

type Props = {
  row: LookupRow
  cast: Cast
  saving: boolean
  /** true once it is saved */
  onSave: (change: TimingChange) => Promise<boolean>
  onClose: () => void
}

/** A rotation's timing settings edited together: one save, one recalculation. */
export function TimingDialog({ row, cast, saving, onSave, onClose }: Props) {
  const [typed, setTyped] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(TIMING_FIELDS.map((field) => [field.key, field.read(row.timing)])),
  )
  const save = async () => {
    const change = changesOf(row.timing, typed)
    if (change === null || (await onSave(change))) {
      onClose()
    }
  }
  return (
    <RotationDialog
      row={row}
      cast={cast}
      onClose={onClose}
      footer={
        <Button
          variant="primary"
          size="sm"
          label={saving ? 'Saving…' : 'Save'}
          isDisabled={saving}
          onClick={() => void save()}
        />
      }
    >
      <div className="lookup-timing-fields">
        {TIMING_FIELDS.map((field) => (
          <NumberInput
            key={field.key}
            label={field.label}
            size="sm"
            units={field.unit}
            isIntegerOnly
            min={0}
            max={field.max}
            value={typed[field.key] ?? null}
            isDisabled={saving}
            onChange={(next) => setTyped((now) => ({ ...now, [field.key]: next }))}
          />
        ))}
      </div>
      <LookGroup row={row} />
    </RotationDialog>
  )
}
