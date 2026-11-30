import { Tab } from '@astryxdesign/core/TabList'
import { TabList } from '../TabList'
import './simPageTabs.css'

type Props = { active: 'rotations' | 'echo-sets' }

/** v1's SimPageTabs: the simulator's two top-level pages, the rotations hub and the Echo Sets page. */
export function SimPageTabs({ active }: Props) {
  return (
    <div className="hub-hdr">
      <div className="hub-kicker">Damage Simulator</div>
      <div className="hub-pages">
        <TabList value={active} onChange={() => {}} hasDivider={false}>
          <Tab value="rotations" label="Rotations" href="/sim" />
          <Tab value="echo-sets" label="Echo Sets" href="/sim/echo-sets" />
        </TabList>
      </div>
    </div>
  )
}
