import { useRef, type ComponentProps } from 'react'
import { holds } from '@/lib/account'
import { Tab, TabList, useSession, useUrlParam } from '@/ui'
import { AdminTab } from './admin/AdminTab'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { SimResults } from '../result/SimResults'
import { CharactersTab, type BuildMember } from './CharactersTab'
import { ImportTab, type ImportTabProps } from './import/ImportTab'
import { DescriptionField } from './DescriptionField'
import type { DescribedRotation } from './DescriptionPreview'
import { InfoFields } from './InfoFields'
import { SettingRow } from './SettingRow'
import { NumberSetting, RotationSettings, RoundTripSetting } from './TimingSettings'
import { StartBuffSettings } from './StartBuffSettings'
import { DisplaySettings } from './DisplaySettings'
import { VerificationSection } from './VerificationSection'
import type { SavedRotation } from '../save/useSavedRotation'
import { useSideFit } from './useSideFit'
import type { Timing } from '@/lib/sim/timing'

type Props = {
  /** the run's result and the team it is split by (the Results tab) */
  results: Omit<ComponentProps<typeof SimResults>, 'meta'>
  /** the saved rotation's name and description (the Details tab) */
  info: SavedRotation
  /** what its description's preview shows and links to */
  described: DescribedRotation
  /** the rotation types the Details tab's difficulty offers, loaded with the page */
  types: string[]
  /** the team's members and their builds (the Characters tab) */
  build: {
    members: BuildMember[]
    builds: Map<number, CharacterBuild>
    onBuild: (id: number, build: CharacterBuild) => void
  }
  /** the recorded run the rotation was imported from (the Import tab); null: not imported, no tab */
  imported: ImportTabProps | null
  fps: number
  enemyGap: number
  timing: Timing
  onFps: (fps: number) => void
  onEnemyGap: (gap: number) => void
  onTiming: (timing: Timing) => void
  /** the team's character ids, and what the run said of each start buff (the Start buffs block) */
  startBuffs: Pick<ComponentProps<typeof StartBuffSettings>, 'team' | 'report'>
}

type SideTab = 'results' | 'details' | 'settings' | 'characters' | 'import' | 'admin'

/** in order: the first is the default */
const SIDE_TABS: readonly SideTab[] = ['results', 'details', 'settings', 'characters', 'import', 'admin']

/** The panel right of the rotation (v1's side panel): its tabs, Results, Details, Settings, Characters, (an imported rotation's) Import and (an admin's) Admin, the open one in the link (`?panel=`). */
export function SimSidePanel({ results, info, described, types, build, imported, ...settings }: Props) {
  const [tab, setTab] = useUrlParam<SideTab>('panel', 'results', SIDE_TABS)
  const isAdmin = holds(useSession().user, 'admin')
  const side = useRef<HTMLElement>(null)
  useSideFit(side)

  return (
    <aside className="sim-side" ref={side}>
      <TabList value={tab} onChange={(next) => setTab(next as SideTab)} size="sm">
        <Tab value="results" label="Results" />
        <Tab value="details" label="Details" />
        <Tab value="settings" label="Settings" />
        <Tab value="characters" label="Characters" />
        {imported !== null && <Tab value="import" label="Import" />}
        {isAdmin && <Tab value="admin" label="Admin" />}
      </TabList>
      {tab === 'results' && (
        <SimResults {...results} meta={[info.info.extraInfo, info.info.type].filter((part) => part !== '')} />
      )}
      {tab === 'details' && (
        <>
          <InfoFields info={info.info} setInfo={info.setInfo} teamSize={info.teamSize} types={types} />
          <VerificationSection rotation={info} />
          <DescriptionField
            {...described}
            info={info.info}
            onChange={(description) => info.setInfo({ description })}
          />
        </>
      )}
      {tab === 'settings' && <RunSettings {...settings} />}
      {tab === 'characters' && <CharactersTab {...build} />}
      {tab === 'import' && imported !== null && <ImportTab {...imported} />}
      {tab === 'admin' && isAdmin && (
        <AdminTab
          presets={{ rows: described.rows, team: results.team, builds: build.builds }}
          buffs={{ timeline: results.timeline, team: results.team }}
        />
      )}
    </aside>
  )
}

type SettingsTab = 'rotation' | 'constants' | 'display' | 'endgame'

/** in order: the first is the default */
const SETTINGS_TABS: readonly SettingsTab[] = ['rotation', 'constants', 'display', 'endgame']

type ConstantProps = Pick<Props, 'fps' | 'enemyGap' | 'timing' | 'onFps' | 'onEnemyGap' | 'onTiming'>

/** The engine's own constants: anyone sees them, only an admin changes them. */
function Constants({ fps, enemyGap, timing, onFps, onEnemyGap, onTiming }: ConstantProps) {
  const locked = !holds(useSession().user, 'admin')
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Constants</h3>
      <SettingRow name="Engine fps" hint="Frames the engine steps per second.">
        <NumberSetting
          label="Engine fps"
          value={fps}
          min={1}
          max={1000}
          onChange={onFps}
          isDisabled={locked}
        />
      </SettingRow>
      <SettingRow
        name="Enemy gap"
        hint="Centimeters from the character to the enemy's surface. Some attacks pick their bullets by distance."
      >
        <NumberSetting
          label="Enemy gap"
          value={enemyGap}
          min={0}
          max={5000}
          onChange={onEnemyGap}
          isDisabled={locked}
        />
      </SettingRow>
      <RoundTripSetting timing={timing} onTiming={onTiming} isDisabled={locked} />
    </section>
  )
}

/** The Settings tab (v1's): Rotation, Constants, Display and Endgame, the open one in the link (`?set=`). */
function RunSettings({
  fps,
  enemyGap,
  timing,
  onFps,
  onEnemyGap,
  onTiming,
  startBuffs,
}: Omit<Props, 'results' | 'build' | 'info' | 'described' | 'types' | 'imported'>) {
  const [tab, setTab] = useUrlParam<SettingsTab>('set', 'rotation', SETTINGS_TABS)
  return (
    <>
      <TabList value={tab} onChange={(next) => setTab(next as SettingsTab)} size="sm" hasDivider={false}>
        <Tab value="rotation" label="Rotation" />
        <Tab value="constants" label="Constants" />
        <Tab value="display" label="Display" />
        <Tab value="endgame" label="Endgame" />
      </TabList>
      <div className="side-settings">
        {tab === 'rotation' && <RotationSettings timing={timing} onTiming={onTiming} />}
        {tab === 'constants' && <Constants {...{ fps, enemyGap, timing, onFps, onEnemyGap, onTiming }} />}
        {tab === 'display' && <DisplaySettings />}
        {tab === 'endgame' && <StartBuffSettings timing={timing} onTiming={onTiming} {...startBuffs} />}
      </div>
    </>
  )
}
