import { useState } from 'react'
import { Chip } from '@/ui'
import { Section } from './Section'
import { Specimen } from './Specimen'

const STATES = ['Any state', 'Verified', 'Draft', 'Withheld']

export function ChipsSection() {
  const [on, setOn] = useState<string[]>(['Any state'])
  const toggle = (key: string) =>
    setOn((held) => (held.includes(key) ? held.filter((one) => one !== key) : [...held, key]))
  return (
    <Section title="Chips" note="Filter toggles: quiet at rest, gold when on. A chip may carry a hint.">
      <Specimen label="Plain">
        {STATES.map((state) => (
          <Chip key={state} label={state} isOn={on.includes(state)} onToggle={() => toggle(state)} />
        ))}
      </Specimen>
      <Specimen label="With a hint, disabled">
        <Chip
          label="All rotations"
          tooltip="Every user's rotations"
          isOn={on.includes('all')}
          onToggle={() => toggle('all')}
        />
        <Chip label="Disabled" isOn={false} onToggle={() => undefined} isDisabled />
      </Specimen>
    </Section>
  )
}
