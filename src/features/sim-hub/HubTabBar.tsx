import { Tab, TabList } from '@/ui'
import { HubViewChips } from './HubViewChips'
import { HUB_TABS, type HubTab } from './simHubFormat'

type Props = {
  tab: HubTab
  onTab: (tab: HubTab) => void
  counts: Record<HubTab, number>
  all: boolean
  moderator: boolean
}

/** v1's HubTabBar: the publish states with their counts, and the hub's other lists. */
export function HubTabBar({ tab, onTab, counts, all, moderator }: Props) {
  return (
    <div className="hub-tabs">
      <TabList value={tab} onChange={(next) => onTab(next as HubTab)} size="sm">
        {HUB_TABS.map(({ key, label }) => (
          <Tab
            key={key}
            value={key}
            label={label}
            className={`hub-tab--${key}`}
            endContent={<span className="wl-chip-n">{counts[key]}</span>}
          />
        ))}
      </TabList>
      <HubViewChips view={all ? 'all' : 'own'} moderator={moderator} />
    </div>
  )
}
