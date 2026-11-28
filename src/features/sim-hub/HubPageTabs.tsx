import { Tab, TabList } from '@/ui'

/** v1's SimPageTabs: the simulator's two top-level pages. Echo Sets is not built yet. */
export function HubPageTabs() {
  return (
    <div className="hub-hdr">
      <div className="hub-kicker">Damage Simulator</div>
      <div className="hub-pages">
        <TabList value="rotations" onChange={() => {}} hasDivider={false}>
          <Tab value="rotations" label="Rotations" href="/sim" />
          <Tab value="echo-sets" label="Echo Sets" aria-disabled />
        </TabList>
      </div>
    </div>
  )
}
