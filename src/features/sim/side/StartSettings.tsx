import { Switch } from '@/ui'
import { SettingRow } from './SettingRow'
import type { Timing } from '@/lib/sim/timing'

type Start = Timing['start']

const BARS: [keyof Start, string, string][] = [
  ['energy', 'Full Energy', 'Every character starts with a full Energy bar.'],
  ['concerto', 'Full Concerto', 'Every character starts with a full Concerto bar.'],
]

/** v1's start settings: the bars every character starts the rotation with (full Energy, empty Concerto unless changed). */
export function StartSettings({ timing, onTiming }: { timing: Timing; onTiming: (timing: Timing) => void }) {
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Start</h3>
      {BARS.map(([key, name, hint]) => (
        <SettingRow key={key} name={name} hint={hint}>
          <Switch
            label={name}
            isLabelHidden
            value={timing.start[key]}
            onChange={(value) => onTiming({ ...timing, start: { ...timing.start, [key]: value } })}
          />
        </SettingRow>
      ))}
    </section>
  )
}
