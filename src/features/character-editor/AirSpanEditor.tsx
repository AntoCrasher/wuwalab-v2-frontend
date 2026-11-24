import type { AirSpanDraft } from '@/lib/abilityDraft'
import { frames } from '@/lib/gameFormat'
import { Button, GridNumber, GridSelect } from '@/ui'
import { AirRollFields } from './AirRollFields'
import { rollText } from './airFormat'

type Props = {
  index: number
  span: AirSpanDraft
  steps: number
  onChange: (span: AirSpanDraft) => void
  onRemove: () => void
}

const SECOND_STEP = 0.01
const NONE = 'none'

function stepOptions(steps: number, none: string | null) {
  const list = Array.from({ length: steps }, (_, step) => ({
    value: String(step),
    label: `step ${step + 1}`,
  }))
  return none === null ? list : [{ value: NONE, label: none }, ...list]
}

function note(span: AirSpanDraft, lands: boolean): string {
  const landing = lands
    ? `lands ${frames(span.toTime ?? 0)} into step ${(span.toStep ?? 0) + 1}`
    : "doesn't land"
  return `takeoff ${frames(span.fromTime)} into step ${span.fromStep + 1}, ${landing} · ${rollText(span.landsInRoll, span.rollFreezeTime)}`
}

export function AirSpanEditor({ index, span, steps, onChange, onRemove }: Props) {
  const lands = span.toStep !== null && span.toTime !== null
  const pickLanding = (step: string) =>
    onChange(
      step === NONE
        ? { ...span, toStep: null, toTime: null, landsInRoll: false, rollFreezeTime: null }
        : { ...span, toStep: Number(step), toTime: span.toTime ?? 0 },
    )

  return (
    <div className="edit-air-row">
      <span>{index + 1}</span>
      <GridSelect
        label="Takeoff step"
        value={String(span.fromStep)}
        options={stepOptions(steps, null)}
        onChange={(step) => onChange({ ...span, fromStep: Number(step) })}
      />
      <GridNumber
        label="Takeoff seconds"
        step={SECOND_STEP}
        value={span.fromTime}
        onChange={(fromTime) => onChange({ ...span, fromTime })}
      />
      <GridSelect
        label="Landing step"
        value={lands ? String(span.toStep) : NONE}
        options={stepOptions(steps, "doesn't land")}
        onChange={pickLanding}
      />
      {lands ? (
        <GridNumber
          label="Landing seconds"
          step={SECOND_STEP}
          value={span.toTime ?? 0}
          onChange={(toTime) => onChange({ ...span, toTime })}
        />
      ) : (
        <span className="wl-dim">-</span>
      )}
      <AirRollFields span={span} lands={lands} onChange={onChange} />
      <Button variant="ghost" size="sm" label="Remove" onClick={onRemove} />
      <span className="edit-air-note">{note(span, lands)}</span>
    </div>
  )
}
