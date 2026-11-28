import { Tab, TabList } from '@/ui'

/** v1's HubTabBar with its one tab left: All and its count. */
export function HubTabBar({ count }: { count: number }) {
  return (
    <div className="hub-tabs">
      <TabList value="all" onChange={() => {}} size="sm">
        <Tab value="all" label="All" endContent={<span className="wl-chip-n">{count}</span>} />
      </TabList>
    </div>
  )
}
