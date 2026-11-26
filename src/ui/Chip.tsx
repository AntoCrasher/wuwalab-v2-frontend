import { ToggleButton } from '@astryxdesign/core/ToggleButton'

type Props = { label: string; isOn: boolean; onToggle: () => void; tooltip?: string }

export function Chip({ label, isOn, onToggle, tooltip }: Props) {
  return (
    <ToggleButton
      size="sm"
      label={label}
      isPressed={isOn}
      onPressedChange={onToggle}
      {...(tooltip === undefined ? {} : { tooltip })}
    >
      {label}
    </ToggleButton>
  )
}
