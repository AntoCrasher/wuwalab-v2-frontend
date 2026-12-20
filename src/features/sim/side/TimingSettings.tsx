import { NumberInput } from '@/ui'
import { SettingRow } from './SettingRow'
import { REACTION_KINDS, type ReactionKind, type Timing } from '@/lib/sim/timing'
import { useUrlFlag } from '@/ui'
import { REACTIONS_OPEN_FLAG } from '../viewFlags'
import { RowNumber } from '../table/RowNumber'
import { SettingFold } from './SettingFold'
import { StartSettings } from './StartSettings'

/** A whole number for a setting: an empty box keeps the value it had. */
export function NumberSetting({
  label,
  value,
  min,
  max,
  onChange,
  isDisabled = false,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  /** shown, not to be changed (the constants, for anyone but an admin) */
  isDisabled?: boolean
}) {
  return (
    <NumberInput
      isDisabled={isDisabled}
      label={label}
      isLabelHidden
      size="sm"
      width={72}
      value={value}
      min={min}
      max={max}
      onChange={(next) => {
        if (next !== null) {
          onChange(next)
        }
      }}
    />
  )
}

type Props = { timing: Timing; onTiming: (timing: Timing) => void }

/** v1's overtime: how long the round runs on once its 2:00 are up (a rotation saved before it has none: 0). */
function OvertimeSetting({ timing, onTiming }: Props) {
  return (
    <SettingRow
      name="Overtime"
      hint="Real frames the round runs on past 2:00 (0-120). Runs through time stop."
    >
      <NumberSetting
        label="Overtime"
        value={timing.overtime ?? 0}
        min={0}
        max={120}
        onChange={(overtime) => onTiming({ ...timing, overtime })}
      />
    </SettingRow>
  )
}

/** Each kind of wait the reaction time covers: its name and what the frames are added to. */
const REACTIONS: Record<ReactionKind, [string, string]> = {
  cooldown: ['After a cooldown', 'Pressing a row or swap once its cooldown ends.'],
  swapIn: ['After swapping in', 'Pressing your first row after a swap.'],
  state: ['After a state change', 'Pressing once landing or a gauge lets the key work.'],
  jump: ['After a jump', 'Earliest press after a Jump.'],
  release: ['After a release', 'Pressing the same key again after letting it go.'],
  echo: ['Echo', 'Frames between pressing an echo and your next action.'],
}

/** The reaction time of each kind of wait: empty follows Reaction time, a number stays as typed. */
function ReactionKinds({ timing, onTiming }: Props) {
  const set = timing.reactions ?? {}
  return (
    <>
      {REACTION_KINDS.map((kind) => {
        const [name, hint] = REACTIONS[kind]
        return (
          <SettingRow key={kind} name={name} hint={hint}>
            <RowNumber
              label={name}
              value={set[kind] ?? null}
              byDefault={timing.reaction}
              min={0}
              onChange={(value) => {
                const { [kind]: _, ...rest } = set
                onTiming({ ...timing, reactions: value === null ? rest : { ...rest, [kind]: value } })
              }}
            />
          </SettingRow>
        )
      })}
    </>
  )
}

/** The round: how long it runs on past 2:00, and how long a row waits for its skill's cooldown before it is an error. */
function RoundSettings({ timing, onTiming }: Props) {
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Round</h3>
      <OvertimeSetting timing={timing} onTiming={onTiming} />
      <SettingRow
        name="Cooldown window"
        hint="Frames a row waits for its skill's cooldown. A longer cooldown is an error."
      >
        <NumberSetting
          label="Cooldown window"
          value={timing.cooldownWindow}
          min={0}
          max={3600}
          onChange={(cooldownWindow) => onTiming({ ...timing, cooldownWindow })}
        />
      </SettingRow>
    </section>
  )
}

/** The player's reaction time; its name opens the kinds of wait it covers, each a sub-setting that follows it. */
function ReactionSettings({ timing, onTiming }: Props) {
  const [open, setOpen] = useUrlFlag(REACTIONS_OPEN_FLAG)
  const set = Object.keys(timing.reactions ?? {}).length
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Reaction time</h3>
      <SettingFold
        name="Reaction time"
        hint="Frames you take to press after a wait ends. Open it to set one kind of wait apart."
        note={set > 0 ? `${set} of ${REACTION_KINDS.length} set` : `${REACTION_KINDS.length} sub-settings`}
        open={open}
        onOpen={setOpen}
        control={
          <NumberSetting
            label="Reaction time"
            value={timing.reaction}
            min={0}
            max={120}
            onChange={(reaction) => onTiming({ ...timing, reaction })}
          />
        }
      >
        <ReactionKinds timing={timing} onTiming={onTiming} />
      </SettingFold>
    </section>
  )
}

/** A frame count from 0 to 120 with its name and hint. */
function Frames({
  name,
  hint,
  value,
  onChange,
}: {
  name: string
  hint: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <SettingRow name={name} hint={hint}>
      <NumberSetting label={name} value={value} min={0} max={120} onChange={onChange} />
    </SettingRow>
  )
}

/** v1's swap and cancel timing: how soon a swap and a cancel land. */
function ExitSettings({ timing, onTiming }: Props) {
  const { swap, cancel } = timing
  return (
    <>
      <section className="side-settings-group">
        <h3 className="side-settings-head">Swaps</h3>
        <Frames
          name="Swap frame"
          hint="Frames added to an ability's own earliest swap frame."
          value={swap.allowance}
          onChange={(allowance) => onTiming({ ...timing, swap: { ...swap, allowance } })}
        />
        <Frames
          name="Minimum swap frame"
          hint="No swap lands before this frame, however early the ability allows one."
          value={swap.minimum}
          onChange={(minimum) => onTiming({ ...timing, swap: { ...swap, minimum } })}
        />
      </section>
      <section className="side-settings-group">
        <h3 className="side-settings-head">Cancels</h3>
        <Frames
          name="Cancel frame"
          hint="Frames added to an ability's own earliest cancel frame."
          value={cancel.allowance}
          onChange={(allowance) => onTiming({ ...timing, cancel: { ...cancel, allowance } })}
        />
        <Frames
          name="Minimum cancel frame"
          hint="No cancel lands before this frame, however early the ability allows one."
          value={cancel.minimum}
          onChange={(minimum) => onTiming({ ...timing, cancel: { ...cancel, minimum } })}
        />
      </section>
    </>
  )
}

/** The Rotation settings, saved with the rotation: the round, swaps, cancels, the reaction time, the start bars. */
export function RotationSettings(props: Props) {
  return (
    <>
      <RoundSettings {...props} />
      <ExitSettings {...props} />
      <ReactionSettings {...props} />
      <StartSettings {...props} />
    </>
  )
}

/** The connection's round trip: what goes through the server waits for it (0: none, as on a local server). */
export function RoundTripSetting({ timing, onTiming, isDisabled }: Props & { isDisabled: boolean }) {
  return (
    <SettingRow
      name="Round trip"
      hint="Milliseconds to the server and back. Buffs on the enemy and after-damage effects wait for it."
    >
      <NumberSetting
        label="Round trip"
        isDisabled={isDisabled}
        value={timing.roundTrip}
        min={0}
        max={1000}
        onChange={(roundTrip) => onTiming({ ...timing, roundTrip })}
      />
    </SettingRow>
  )
}
