import { useRef, type ComponentProps } from 'react'
import { useUrlParam } from '@/ui'
import { Tab, TabList } from '@/ui'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { SimResults } from '../result/SimResults'
import { CharactersTab, type BuildMember } from './CharactersTab'
import { InfoFields, type InfoDetails } from './InfoFields'
import { MacroSettings } from './MacroSettings'
import { SettingRow } from './SettingRow'
import { NumberSetting, OvertimeSetting, TimingSettings } from './TimingSettings'
import { StartSettings } from './StartSettings'
import { ViewSettings } from './ViewSettings'
import { useSideFit } from './useSideFit'
import type { Timing } from '../useSim'

type Props = {
  /** the run's result and the team it is split by (the Results tab) */
  results: Omit<ComponentProps<typeof SimResults>, 'meta'>
  /** the saved rotation's name and description (the Info tab) */
  info: InfoDetails
  /** the rotation types the Info tab's difficulty offers, loaded with the page */
  types: string[]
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

type SideTab = 'results' | 'info' | 'settings' | 'characters'

/** in order: the first is the default */
const SIDE_TABS: readonly SideTab[] = ['results', 'info', 'settings', 'characters']

/** The panel right of the rotation (v1's side panel): its tabs, Results, Info, Settings and Characters, the open one in the link (`?panel=`). */
export function SimSidePanel({ results, info, types, build, ...settings }: Props) {
  const [tab, setTab] = useUrlParam<SideTab>('panel', 'results', SIDE_TABS)
  const side = useRef<HTMLElement>(null)
  useSideFit(side)

  return (
    <aside className="sim-side" ref={side}>
      <TabList value={tab} onChange={(next) => setTab(next as SideTab)} size="sm">
        <Tab value="results" label="Results" />
        <Tab value="info" label="Info" />
        <Tab value="settings" label="Settings" />
        <Tab value="characters" label="Characters" />
      </TabList>
      {tab === 'results' && (
        <SimResults {...results} meta={[info.extraInfo, info.type].filter((part) => part !== '')} />
      )}
      {tab === 'info' && <InfoFields {...info} types={types} />}
      {tab === 'settings' && <RunSettings {...settings} timeline={results.timeline} />}
      {tab === 'characters' && <CharactersTab {...build} />}
    </aside>
  )
}

/** The Settings tab: the run, then the swap and cancel timing. */
function RunSettings({
  fps,
  enemyGap,
  timing,
  onFps,
  onEnemyGap,
  onTiming,
  timeline,
}: Omit<Props, 'results' | 'build' | 'info' | 'types'> & { timeline: SimTimeline | null }) {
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
          <OvertimeSetting timing={timing} onTiming={onTiming} />
        </section>
        <StartSettings timing={timing} onTiming={onTiming} />
        <TimingSettings timing={timing} onTiming={onTiming} />
        <ViewSettings />
        <MacroSettings timeline={timeline} />
      </div>
    </>
  )
}
