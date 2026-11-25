import { useState } from 'react'
import { NumberInput, Tab, TabList } from '@/ui'
import { SettingRow } from './SettingRow'

type Props = {
  fps: number
  enemyGap: number
  onFps: (fps: number) => void
  onEnemyGap: (gap: number) => void
}

type SideTab = 'settings'

/** A whole number for a setting: an empty box keeps the value it had. */
function NumberSetting({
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

/** The panel right of the rotation (v1's side panel): its tabs, Settings for now. */
export function SimSidePanel({ fps, enemyGap, onFps, onEnemyGap }: Props) {
  const [tab, setTab] = useState<SideTab>('settings')

  return (
    <aside className="sim-side">
      <TabList value={tab} onChange={(next) => setTab(next as SideTab)} size="sm">
        <Tab value="settings" label="Settings" />
      </TabList>
      <div className="side-settings">
        <section className="side-settings-group">
          <h3 className="side-settings-head">Run</h3>
          <SettingRow name="Engine fps" hint="Frames the engine steps per second.">
            <NumberSetting label="Engine fps" value={fps} min={1} max={1000} onChange={onFps} />
          </SettingRow>
          <SettingRow
            name="Enemy gap"
            hint="Centimeters from the character to the enemy's surface. Some attacks pick their bullets by distance."
          >
            <NumberSetting label="Enemy gap" value={enemyGap} min={0} max={5000} onChange={onEnemyGap} />
          </SettingRow>
        </section>
      </div>
    </aside>
  )
}
