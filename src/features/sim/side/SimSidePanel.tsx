import { useRef, useState } from 'react'
import { Tab, TabList } from '@/ui'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { CharactersTab, type BuildMember } from './CharactersTab'
import { SettingRow } from './SettingRow'
import { NumberSetting, TimingSettings } from './TimingSettings'
import { useSideFit } from './useSideFit'
import type { Timing } from '../useSim'

type Props = {
  /** the team's members and their builds (the Characters tab) */
  build: {
    members: BuildMember[]
    builds: Map<number, CharacterBuild>
    onBuild: (id: number, build: CharacterBuild) => void
  }
  fps: number
  enemyGap: number
  timing: Timing
  onFps: (fps: number) => void
  onEnemyGap: (gap: number) => void
  onTiming: (timing: Timing) => void
}

type SideTab = 'settings' | 'characters'

/** The panel right of the rotation (v1's side panel): its tabs, Settings and Characters. */
export function SimSidePanel({ build, ...settings }: Props) {
  const [tab, setTab] = useState<SideTab>('settings')
  const side = useRef<HTMLElement>(null)
  useSideFit(side)

  return (
    <aside className="sim-side" ref={side}>
      <TabList value={tab} onChange={(next) => setTab(next as SideTab)} size="sm">
        <Tab value="settings" label="Settings" />
        <Tab value="characters" label="Characters" />
      </TabList>
      {tab === 'settings' ? <RunSettings {...settings} /> : <CharactersTab {...build} />}
    </aside>
  )
}

/** The Settings tab: the run, then the swap and cancel timing. */
function RunSettings({ fps, enemyGap, timing, onFps, onEnemyGap, onTiming }: Omit<Props, 'build'>) {
  return (
    <>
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
          <SettingRow
            name="Round start buffer"
            hint="Frames the first skill's key is held before the round starts, so a held skill comes out at once."
          >
            <NumberSetting
              label="Round start buffer"
              value={timing.swap.opening}
              min={0}
              max={600}
              onChange={(opening) => onTiming({ ...timing, swap: { ...timing.swap, opening } })}
            />
          </SettingRow>
        </section>
        <TimingSettings timing={timing} onTiming={onTiming} />
      </div>
    </>
  )
}
