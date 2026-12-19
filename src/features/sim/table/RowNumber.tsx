import type { KeyboardEvent } from 'react'
import { NumberInput } from '@/ui'

/** the longest frame count a row takes: a two-minute round */
const MAX = 7200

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
  // up / down step by 1 and stop at the ends (the input's own stepping wraps past the minimum); in an empty box
  // they step from the run's default (the dim number) as it is, halves kept
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0
    if (step === 0 || (value === null && byDefault === null)) {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    const next = Math.round(((value ?? byDefault ?? 0) + step) * 100) / 100
    onChange(Math.min(MAX, Math.max(min, next)))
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
        max={MAX}
        hasClear
        onChange={onChange}
      />
    </div>
  )
}
