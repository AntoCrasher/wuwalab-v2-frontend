import { Select, Switch, useJson } from '@/ui'
import type { StartBuff } from '@/lib/sim/simTypes'
import { SettingRow } from './SettingRow'
import type { Timing } from '@/lib/sim/timing'

type Props = {
  timing: Timing
  onTiming: (timing: Timing) => void
  team: number[]
  report: { key: string; applied: boolean; note: string }[]
}

const TEAM = 'matrix-team:'

/** What a start buff does, then what the run said of it (or why the engine cannot run it). */
function hintOf(buff: StartBuff, report: Props['report'], on: boolean): string {
  const said = on ? report.find((one) => one.key === buff.key) : undefined
  const state = buff.supported ? (said?.note ?? '') : `Not run: ${buff.unsupported.join(', ')}`
  return [buff.description, state].filter((part) => part !== '').join(' — ')
}

function useCatalog(): StartBuff[] {
  const loaded = useJson<StartBuff[]>('/api/engine/start-buffs')
  return loaded.state === 'ready' ? loaded.data : []
}

/** The rotation's start buffs: each team member's Matrix enhancement, and the Matrix team buff picked for the fight. */
export function StartBuffSettings({ timing, onTiming, team, report }: Props) {
  const catalog = useCatalog()
  const picked = timing.startBuffs
  const set = (next: string[]) => onTiming({ ...timing, startBuffs: next })
  const roles = catalog.filter((one) => one.group === 'matrix-role' && team.includes(one.character ?? 0))
  const teamBuffs = catalog.filter((one) => one.group === 'matrix-team')
  const teamKey = picked.find((key) => key.startsWith(TEAM)) ?? ''
  const teamBuff = teamBuffs.find((one) => one.key === teamKey)
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Start buffs · Matrix</h3>
      {roles.map((buff) => (
        <SettingRow
          key={buff.key}
          name={`${buff.name}: enhancement`}
          hint={hintOf(buff, report, picked.includes(buff.key))}
        >
          <Switch
            label={buff.name}
            isLabelHidden
            value={picked.includes(buff.key)}
            onChange={(on) => set(on ? [...picked, buff.key] : picked.filter((key) => key !== buff.key))}
          />
        </SettingRow>
      ))}
      <SettingRow
        name="Team buff"
        hint={teamBuff === undefined ? 'The buff picked before the fight.' : hintOf(teamBuff, report, true)}
      >
        <Select
          label="Team buff"
          isLabelHidden
          size="sm"
          width="220px"
          options={[
            { value: '', label: 'None' },
            ...teamBuffs.map((one) => ({
              value: one.key,
              label: one.supported ? one.name : `${one.name} (not run)`,
            })),
          ]}
          value={teamKey}
          onChange={(key: string) =>
            set([...picked.filter((one) => !one.startsWith(TEAM)), ...(key === '' ? [] : [key])])
          }
        />
      </SettingRow>
    </section>
  )
}
