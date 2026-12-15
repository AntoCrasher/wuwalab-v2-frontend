import type { CSSProperties } from 'react'
import { ToggleButton } from '@astryxdesign/core/ToggleButton'

type Props = {
  label: string
  isOn: boolean
  onToggle: () => void
  tooltip?: string
  isDisabled?: boolean
  count?: number
  /** a character's chip: its name and its pressed highlight in this color */
  color?: string
  size?: 'sm' | 'md'
}

export function Chip(props: Props) {
  const { label, isOn, onToggle, tooltip, isDisabled = false, count, color, size = 'sm' } = props
  const tone = color === undefined ? {} : { style: { '--wl-press-tone': color } as CSSProperties }
  return (
    <ToggleButton
      size={size}
      label={label}
      isPressed={isOn}
      onPressedChange={onToggle}
      isDisabled={isDisabled}
      {...tone}
      {...(tooltip === undefined ? {} : { tooltip })}
    >
      {color === undefined ? label : <span style={{ color }}>{label}</span>}
      {count !== undefined && <span className="wl-chip-n">{count}</span>}
    </ToggleButton>
  )
}
