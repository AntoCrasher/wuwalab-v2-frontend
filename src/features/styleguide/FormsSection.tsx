import { useState } from 'react'
import {
  ColorField,
  NumberInput,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  Slider,
  Switch,
  TextArea,
  TextInput,
} from '@/ui'
import { Section } from './Section'
import { Specimen } from './Specimen'

const SCOPES = ['published', 'edited', 'draft']

export function FormsSection() {
  const [text, setText] = useState('Hiyuki')
  const [frames, setFrames] = useState<number | null>(120)
  const [scope, setScope] = useState('published')
  const [notes, setNotes] = useState('Two lines\nof notes.')
  const [isOn, setIsOn] = useState(false)
  const [level, setLevel] = useState(10)
  const [color, setColor] = useState('#cea0f2')
  return (
    <Section
      title="Form controls"
      note="Text and number fields, dropdowns, switches, segmented choices and sliders. Labels can be hidden inside dense bars."
    >
      <Specimen label="Text, number, select">
        <TextInput label="Search" isLabelHidden size="sm" value={text} onChange={setText} />
        <NumberInput label="Frames" isLabelHidden size="sm" value={frames} onChange={setFrames} />
        <Select label="Scope" isLabelHidden size="sm" options={SCOPES} value={scope} onChange={setScope} />
      </Specimen>
      <Specimen label="Text area">
        <TextArea label="Notes" isLabelHidden size="sm" value={notes} onChange={setNotes} />
      </Specimen>
      <Specimen label="Switch, segmented choice">
        <Switch label="Hit details" value={isOn} onChange={setIsOn} />
        <SegmentedControl label="Scope" size="sm" value={scope} onChange={setScope}>
          {SCOPES.map((one) => (
            <SegmentedControlItem key={one} value={one} label={one} />
          ))}
        </SegmentedControl>
      </Specimen>
      <Specimen label="Slider">
        <div className="sg-slider">
          <Slider
            label={`Skill level ${level}`}
            min={1}
            max={10}
            step={1}
            value={level}
            onChange={setLevel}
          />
        </div>
      </Specimen>
      <Specimen label="Color">
        <ColorField label="Color" value={color} onChange={setColor} />
      </Specimen>
    </Section>
  )
}
