import type { ReactNode } from 'react'
import type { BuffEntry } from '@/lib/buffTypes'
import { Button, GridSelect, GridText, HStack, SegmentedControl, SegmentedControlItem, TextArea } from '@/ui'
import { EffectField } from './EffectField'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="edit-field">
      <span className="ce-label">{label}</span>
      {children}
    </div>
  )
}

type Props = {
  entry: BuffEntry
  sources: string[]
  stackLimit: number
  onChange: (entry: BuffEntry) => void
}

/** The buff's name, effect, source and notes, as you set them. */
export function BuffForm({ entry, sources, stackLimit, onChange }: Props) {
  const sourceOptions = [
    { value: '', label: 'No source' },
    ...sources.map((one) => ({ value: one, label: one })),
  ]
  return (
    <div className="bc-form">
      <Field label="Name">
        <GridText label="Name" value={entry.name} onChange={(name) => onChange({ ...entry, name })} />
      </Field>
      <EffectField
        value={entry.effect}
        stackLimit={stackLimit}
        onChange={(effect) => onChange({ ...entry, effect })}
      />
      <Field label="Applies to">
        <SegmentedControl
          label="Who the buff applies to when it is on a character"
          size="sm"
          value={entry.scope}
          onChange={(scope) => onChange({ ...entry, scope: scope === 'team' ? 'team' : 'player' })}
        >
          <SegmentedControlItem value="player" label="Player" />
          <SegmentedControlItem value="team" label="Team" />
        </SegmentedControl>
      </Field>
      <Field label="Source">
        <GridSelect
          label="Source"
          value={entry.source ?? ''}
          options={sourceOptions}
          onChange={(source) => onChange({ ...entry, source: source === '' ? null : source })}
        />
      </Field>
      <Field label="Notes">
        <TextArea
          label="Notes"
          isLabelHidden
          size="sm"
          value={entry.notes}
          onChange={(notes: string) => onChange({ ...entry, notes })}
        />
      </Field>
    </div>
  )
}

type ActionProps = { canSave: boolean; isSaved: boolean; onSave: () => void; onClear: () => void }

export function BuffFormActions({ canSave, isSaved, onSave, onClear }: ActionProps) {
  return (
    <HStack gap={1} justify="end">
      {isSaved && <Button variant="ghost" size="sm" label="Clear" onClick={onClear} />}
      <Button variant="primary" size="sm" label="Save" isDisabled={!canSave} onClick={onSave} />
    </HStack>
  )
}
