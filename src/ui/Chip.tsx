import { ToggleButton } from '@astryxdesign/core/ToggleButton'

type Props = { label: string; isOn: boolean; onToggle: () => void; tooltip?: string; isDisabled?: boolean }

export function Chip({ label, isOn, onToggle, tooltip, isDisabled = false }: Props) {
  return (
    <ToggleButton
      size="sm"
      label={label}
      isPressed={isOn}
      onPressedChange={onToggle}
      isDisabled={isDisabled}
      {...(tooltip === undefined ? {} : { tooltip })}
    >
      {label}
    </ToggleButton>
  )
}
