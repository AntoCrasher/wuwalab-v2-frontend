import { useNavigate } from 'react-router-dom'
import { Chip, Tab, TabList } from '@/ui'
import { HUB_TABS, type HubTab } from './simHubFormat'

type Props = {
  tab: HubTab
  onTab: (tab: HubTab) => void
  counts: Record<HubTab, number>
  all: boolean
  moderator: boolean
}

/** v1's HubTabBar: the publish states with their counts and, for moderators, v1's All rotations switch (HubViewLinks). */
export function HubTabBar({ tab, onTab, counts, all, moderator }: Props) {
  const navigate = useNavigate()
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
      {moderator && (
        <span className="hub-tab-actions">
          <Chip
            label="All rotations"
            isOn={all}
            tooltip={all ? 'Back to your own rotations' : "Every account's rotations"}
            onToggle={() => void navigate(`${all ? '/sim' : '/sim/all'}${window.location.search}`)}
          />
        </span>
      )}
    </div>
  )
}
