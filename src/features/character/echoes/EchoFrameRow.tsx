import { useState } from 'react'
import type { EchoFrameEdit, EchoFrameEntry } from '@/lib/echoFrameTypes'
import { ECHO_PREFIX, type SimEcho } from '@/lib/sim/simEchoes'
import { Button, Chip, GridText } from '@/ui'

type Props = {
  entry: EchoFrameEntry
  echo: SimEcho
  onSave: (edit: EchoFrameEdit) => void
  onSimulate: () => void
  onDelete: () => void
}

/** `68=6000, 12=50`: each attribute id and the value it starts at. */
function startText(start: Record<string, number>): string {
  return Object.entries(start)
    .map(([attribute, value]) => `${attribute}=${value}`)
    .join(', ')
}

/** The pairs of a start text; null when a part is not `id=value`. */
function startOf(text: string): Record<string, number> | null {
  const out: Record<string, number> = {}
  for (const part of text.split(',').map((one) => one.trim())) {
    if (part === '') {
      continue
    }
    const [attribute, value] = part.split('=').map((one) => Number(one.trim()))
    if (
      attribute === undefined ||
      value === undefined ||
      !Number.isInteger(attribute) ||
      Number.isNaN(value)
    ) {
      return null
    }
    out[String(attribute)] = value
  }
  return out
}

/** The skill ids of an after text, in order; null when a part is no number. */
function afterOf(text: string): number[] | null {
  const ids = text
    .split(',')
    .map((one) => one.trim())
    .filter((one) => one !== '')
    .map(Number)
  return ids.every(Number.isInteger) ? ids : null
}

/** A text field that saves on Enter or on leaving it, when its text changed and reads as a value. */
function Field<T>(props: {
  label: string
  placeholder: string
  text: string
  read: (text: string) => T | null
  onSave: (value: T) => void
}) {
  const [text, setText] = useState(props.text)
  const save = () => {
    const value = props.read(text)
    if (text !== props.text && value !== null) {
      props.onSave(value)
    }
  }
  return (
    <span
      className="echo-frame-field"
      onBlur={save}
      onKeyDown={(event) => (event.key === 'Enter' ? save() : undefined)}
    >
      <GridText label={props.label} placeholder={props.placeholder} value={text} onChange={setText} />
    </span>
  )
}

function statusOf(entry: EchoFrameEntry): string {
  if (entry.error !== null) {
    return entry.error
  }
  return entry.simulatedAt === null ? 'never simulated' : new Date(entry.simulatedAt).toLocaleString()
}

/**
 * One frame entry on a line of the entries' grid (`EchoFrameEntries` heads its columns): the skill it plays, its name
 * on the page, the skills played before it, the attributes it starts with, whether it is cast from the air, when it
 * last ran or why not, then Simulate and Delete.
 */
export function EchoFrameRow({ entry, echo, onSave, onSimulate, onDelete }: Props) {
  const skill = echo.skills.find((one) => one.skill === entry.skill)
  const after = entry.after.join(', ')
  const start = startText(entry.start)
  return (
    <div className="echo-frame-row">
      <span className="echo-skill-id">{entry.skill}</span>
      <Field
        key={`label:${entry.label ?? ''}`}
        label="Name on the page"
        placeholder={(skill?.label ?? String(entry.skill)).replace(ECHO_PREFIX, '')}
        text={entry.label ?? ''}
        read={(text) => text.trim()}
        onSave={(label) => onSave({ label: label === '' ? null : label })}
      />
      <Field
        key={`after:${after}`}
        label="Played after (skill ids)"
        placeholder="—"
        text={after}
        read={afterOf}
        onSave={(ids) => onSave({ after: ids })}
      />
      <Field
        key={`start:${start}`}
        label="Starts with (attribute=value)"
        placeholder="—"
        text={start}
        read={startOf}
        onSave={(value) => onSave({ start: value })}
      />
      <Chip
        label="Air"
        tooltip="Cast from the air: the summoner jumps first"
        isOn={entry.air}
        onToggle={() => onSave({ air: !entry.air })}
      />
      <span className={entry.error === null ? 'echo-frame-status' : 'echo-frame-status is-error'}>
        {statusOf(entry)}
      </span>
      <Button variant="ghost" size="sm" label="Simulate" onClick={onSimulate} />
      <Button variant="ghost" size="sm" label="Delete" onClick={onDelete} />
    </div>
  )
}
