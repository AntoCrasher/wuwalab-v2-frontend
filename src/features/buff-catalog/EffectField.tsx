import { useRef, useState } from 'react'
import { readsStacks, renderEffect } from '@/lib/buffEffect'
import { Chip, Slider, TextInput } from '@/ui'

const TOKENS = [
  { label: 'stacks', text: '{stacks}', tooltip: 'The buff stacks now' },
  { label: '× stacks', text: '{1 * stacks}', tooltip: 'A value per stack: change 1 to the per-stack amount' },
  { label: 'max', text: '{max}', tooltip: 'The stack limit' },
  { label: 'X', text: '{X}', tooltip: 'A value the sim does not work out yet' },
]

/** The effect as it reads, at any stack count when it changes with its stacks. */
function EffectPreview({ value, stackLimit }: { value: string; stackLimit: number }) {
  const [stacks, setStacks] = useState(stackLimit)
  return (
    <div className="bc-preview">
      <span className="bc-effect">{renderEffect(value, stacks, stackLimit)}</span>
      {readsStacks(value) && stackLimit > 1 && (
        <Slider
          label={`At ${stacks} of ${stackLimit} stacks`}
          min={1}
          max={stackLimit}
          step={1}
          value={stacks}
          onChange={(next: number) => setStacks(next)}
        />
      )}
    </div>
  )
}

type Props = { value: string; stackLimit: number; onChange: (value: string) => void }

/**
 * The effect text, with chips that insert a value at the cursor and a preview: `Crit DMG +{4 * stacks}%` reads
 * Crit DMG +12% at 3 stacks.
 */
export function EffectField({ value, stackLimit, onChange }: Props) {
  const caret = useRef<number | null>(null)
  const remember = (target: EventTarget) => {
    caret.current = target instanceof HTMLInputElement ? target.selectionStart : caret.current
  }
  const insert = (text: string) => {
    const at = caret.current ?? value.length
    onChange(value.slice(0, at) + text + value.slice(at))
    caret.current = at + text.length
  }
  return (
    <div className="edit-field">
      <span className="ce-label">Effect</span>
      <span
        className="bc-effect-input"
        onKeyUp={(event) => remember(event.target)}
        onClick={(event) => remember(event.target)}
      >
        <TextInput label="Effect" isLabelHidden size="sm" width="100%" value={value} onChange={onChange} />
      </span>
      <span className="ce-color-row">
        {TOKENS.map((token) => (
          <Chip
            key={token.label}
            label={token.label}
            tooltip={token.tooltip}
            isOn={false}
            onToggle={() => insert(token.text)}
          />
        ))}
      </span>
      {value !== '' && <EffectPreview value={value} stackLimit={stackLimit} />}
    </div>
  )
}
