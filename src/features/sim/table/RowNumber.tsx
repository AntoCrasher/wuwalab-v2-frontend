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
  return (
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
  )
}
