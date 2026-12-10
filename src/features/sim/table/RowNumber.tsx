import type { KeyboardEvent } from 'react'
import { NumberInput } from '@/ui'

type Props = {
  label: string
  value: number | null
  /** what the run uses while the box is empty */
  byDefault: number | null
  min: number
  onChange: (value: number | null) => void
}

/** A frame count of a row, halves and other decimals too: empty is the run's default, shown dim in the box. */
export function RowNumber({ label, value, byDefault, min, onChange }: Props) {
  // up / down in an empty box step from the run's default (the dim number), not from nothing
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0
    if (step === 0 || value !== null || byDefault === null) {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    const from = step > 0 ? Math.floor(byDefault + 1e-6) : Math.ceil(byDefault - 1e-6)
    onChange(Math.min(7200, Math.max(min, from + step)))
  }
  return (
    <div style={{ display: 'contents' }} onKeyDownCapture={onKeyDown}>
      <NumberInput
        label={label}
        isLabelHidden
        size="sm"
        width={84}
        value={value}
        placeholder={byDefault === null ? '' : String(Math.round(byDefault * 100) / 100)}
        min={min}
        max={7200}
        hasClear
        onChange={onChange}
      />
    </div>
  )
}
