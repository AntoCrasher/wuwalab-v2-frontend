import { useTerms } from '@/ui'
import { Chip, SegmentedControl, SegmentedControlItem, Tab, TabList, TextInput } from '@/ui'
import { TABS, type RosterTab } from './roster'

export type Sort = 'latest' | 'az'

type TabsProps = {
  counts: Record<RosterTab, number>
  tab: RosterTab
  onTab: (tab: RosterTab) => void
  sort: Sort
  onSort: (sort: Sort) => void
}

/** v1's tab rail: one tab per group with its count, the sort riding its right end. */
export function RosterTabs({ counts, tab, onTab, sort, onSort }: TabsProps) {
  return (
    <div className="roster-tabs">
      <TabList value={tab} onChange={(next) => onTab(next as RosterTab)} size="lg">
        {TABS.map((one) => (
          <Tab
            key={one.key}
            value={one.key}
            label={one.label}
            endContent={<span className="roster-count">{counts[one.key]}</span>}
          />
        ))}
      </TabList>
      <span className="roster-sort">
        <span className="roster-sort-lbl">Sort</span>
        <SegmentedControl
          label="Sort"
          size="sm"
          value={sort}
          onChange={(value) => onSort(value === 'az' ? 'az' : 'latest')}
        >
          <SegmentedControlItem value="latest" label="Latest" />
          <SegmentedControlItem value="az" label="A-Z" />
        </SegmentedControl>
      </span>
    </div>
  )
}

type ToolbarProps = {
  query: string
  onQuery: (query: string) => void
  elements: number[]
  element: number | null
  onElement: (element: number | null) => void
}

/** The name filter, then one chip per element (All first). */
export function RosterToolbar({ query, onQuery, elements, element, onElement }: ToolbarProps) {
  const { lists } = useTerms()
  const names = lists.find((list) => list.list === 'element')?.terms ?? []
  return (
    <div className="roster-toolbar">
      <span className="roster-filter">
        <TextInput
          label="Filter characters"
          isLabelHidden
          placeholder="Filter characters..."
          value={query}
          hasClear
          onChange={onQuery}
        />
      </span>
      <div className="attr-chips">
        <Chip label="All" isOn={element === null} onToggle={() => onElement(null)} />
        {elements.map((id) => (
          <Chip
            key={id}
            label={names.find((term) => term.id === id)?.name ?? String(id)}
            isOn={element === id}
            onToggle={() => onElement(element === id ? null : id)}
          />
        ))}
      </div>
    </div>
  )
}
