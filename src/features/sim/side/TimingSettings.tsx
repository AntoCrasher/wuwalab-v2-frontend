import { NumberInput } from '@/ui'
import { SettingRow } from './SettingRow'
import type { Timing } from '../useSim'

/** A whole number for a setting: an empty box keeps the value it had. */
export function NumberSetting({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <NumberInput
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
export function OvertimeSetting({ timing, onTiming }: Props) {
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

/** How long a row waits for its skill's cooldown before the run calls it an error, and the player's reaction time. */
function WaitSettings({ timing, onTiming }: Props) {
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Waits</h3>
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
      <SettingRow
        name="Reaction time"
        hint="Frames added before pressing again after a wait: landing, or the attack before reaching the point where the key gives the next one."
      >
        <NumberSetting
          label="Reaction time"
          value={timing.reaction}
          min={0}
          max={120}
          onChange={(reaction) => onTiming({ ...timing, reaction })}
        />
      </SettingRow>
    </section>
  )
}

/** The connection: what goes through the server waits a round trip (0: none, as on a local server). */
function NetworkSettings({ timing, onTiming }: Props) {
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Network</h3>
      <SettingRow
        name="Round trip"
        hint="Milliseconds to the server and back. Buffs on the enemy and after-damage effects wait for it."
      >
        <NumberSetting
          label="Round trip"
          value={timing.roundTrip}
          min={0}
          max={1000}
          onChange={(roundTrip) => onTiming({ ...timing, roundTrip })}
        />
      </SettingRow>
    </section>
  )
}

/** What the player and the connection add: the waits, how keys are pressed, the round trip. */
function PlayerSettings(props: Props) {
  return (
    <>
      <WaitSettings {...props} />
      <InputSettings {...props} />
      <NetworkSettings {...props} />
    </>
  )
}

const INPUTS: [keyof Timing['inputs'], string, string][] = [
  ['tap', 'Tap length', 'Frames a tapped key stays down before it comes up.'],
  [
    'buffer',
    'Buffer lead',
    'Frames early a press goes down when the game keeps it in its input buffer. Where the game drops an early press, it lands on the exact frame.',
  ],
  [
    'hold',
    'Hold lead',
    'Frames a held key goes down before its hold time, so a heavy is charged before it can come out.',
  ],
  [
    'margin',
    'Input margin',
    'Frames each key stays away from the edges of the window it can go down in with the same result. 0 puts it on the ideal frame; a window too tight for the margin is flagged on its row.',
  ],
]

/** How the simulated player presses the keys (the timeline's Inputs lane shows them). */
function InputSettings({ timing, onTiming }: Props) {
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Inputs</h3>
      {INPUTS.map(([key, name, hint]) => (
        <SettingRow key={key} name={name} hint={hint}>
          <NumberSetting
            label={name}
            value={timing.inputs[key]}
            min={key === 'tap' ? 1 : 0}
            max={60}
            onChange={(value) => onTiming({ ...timing, inputs: { ...timing.inputs, [key]: value } })}
          />
        </SettingRow>
      ))}
    </section>
  )
}

/** The player's timing (v1's timing settings), in 60 fps frames: how soon a swap and a cancel land, how long a cooldown is waited for. */
export function TimingSettings({ timing, onTiming }: Props) {
  const { swap, cancel } = timing
  const frames = (name: string, hint: string, value: number, set: (value: number) => void) => (
    <SettingRow name={name} hint={hint}>
      <NumberSetting label={name} value={value} min={0} max={120} onChange={set} />
    </SettingRow>
  )
  return (
    <>
      <section className="side-settings-group">
        <h3 className="side-settings-head">Swaps</h3>
        {frames(
          'Swap frame',
          "Frames added to an ability's own earliest swap frame.",
          swap.allowance,
          (allowance) => onTiming({ ...timing, swap: { ...swap, allowance } }),
        )}
        {frames(
          'Minimum swap frame',
          'No swap lands before this frame, however early the ability allows one.',
          swap.minimum,
          (minimum) => onTiming({ ...timing, swap: { ...swap, minimum } }),
        )}
        {frames(
          'Swap buffer',
          "Frames before a swap that the next character's key is pressed, so a held skill comes out sooner.",
          swap.buffer,
          (buffer) => onTiming({ ...timing, swap: { ...swap, buffer } }),
        )}
      </section>
      <section className="side-settings-group">
        <h3 className="side-settings-head">Cancels</h3>
        {frames(
          'Cancel frame',
          "Frames added to an ability's own earliest cancel frame.",
          cancel.allowance,
          (allowance) => onTiming({ ...timing, cancel: { ...cancel, allowance } }),
        )}
        {frames(
          'Minimum cancel frame',
          'No cancel lands before this frame, however early the ability allows one.',
          cancel.minimum,
          (minimum) => onTiming({ ...timing, cancel: { ...cancel, minimum } }),
        )}
      </section>
      <PlayerSettings timing={timing} onTiming={onTiming} />
    </>
  )
}
