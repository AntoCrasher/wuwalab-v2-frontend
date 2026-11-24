import type { AirSpanDraft } from '@/lib/abilityDraft'
import { GridCheck, GridNumber, GridSelect } from '@/ui'

type Props = { span: AirSpanDraft; lands: boolean; onChange: (span: AirSpanDraft) => void }

const SECOND_STEP = 0.01
const NONE = 'none'
const FREEZE_OPTIONS = [
  { value: NONE, label: 'not frozen' },
  { value: 'at', label: 'frozen at' },
]

export function AirRollFields({ span, lands, onChange }: Props) {
  return (
    <>
      <GridCheck
        label="Lands into Land_Roll"
        value={span.landsInRoll}
        isDisabled={!lands}
        onChange={(landsInRoll) => onChange({ ...span, landsInRoll, rollFreezeTime: null })}
      />
      {span.landsInRoll ? (
        <GridSelect
          label="Roll freeze"
          value={span.rollFreezeTime === null ? NONE : 'at'}
          options={FREEZE_OPTIONS}
          onChange={(kind) =>
            onChange({ ...span, rollFreezeTime: kind === NONE ? null : (span.rollFreezeTime ?? 0) })
          }
        />
      ) : (
        <span className="wl-dim">-</span>
      )}
      {span.rollFreezeTime === null ? (
        <span className="wl-dim">-</span>
      ) : (
        <GridNumber
          label="Roll freeze seconds after landing"
          step={SECOND_STEP}
          value={span.rollFreezeTime}
          onChange={(rollFreezeTime) => onChange({ ...span, rollFreezeTime })}
        />
      )}
    </>
  )
}
