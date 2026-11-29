import type { ReactNode } from 'react'
import { useTerms } from '@/ui'
import { Chip, SegmentedControl, SegmentedControlItem, Tab, TabList, TextInput } from '@/ui'

export type Sort = 'latest' | 'az'

type TabsProps<T extends string> = {
  /** the page's groups: a character's rarity, an echo's cost */
  tabs: { key: T; label: string }[]
  counts: Partial<Record<T, number>>
  tab: T
  onTab: (tab: T) => void
  sort: Sort
  onSort: (sort: Sort) => void
}

/** v1's tab rail: one tab per group with its count, the sort riding its right end. */
export function RosterTabs<T extends string>({ tabs, counts, tab, onTab, sort, onSort }: TabsProps<T>) {
  return (
    <div className="roster-tabs">
      <TabList value={tab} onChange={(next) => onTab(next as T)} size="lg">
        {tabs.map((one) => (
          <Tab
            key={one.key}
            value={one.key}
            label={one.label}
            endContent={<span className="roster-count">{counts[one.key] ?? 0}</span>}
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
  /** what the page lists, in the filter's hint: characters, echoes */
  noun: string
  /** a switch of the page's own, between the filter and the element chips */
  extra?: ReactNode
  query: string
  onQuery: (query: string) => void
  elements: number[]
  element: number | null
  onElement: (element: number | null) => void
}

/** The name filter, then one chip per element (All first). */
export function RosterToolbar(props: ToolbarProps) {
  const { noun, extra, query, onQuery, elements, element, onElement } = props
  const { lists } = useTerms()
  const names = lists.find((list) => list.list === 'element')?.terms ?? []
  return (
    <div className="roster-toolbar">
      <span className="roster-filter">
        <TextInput
          label={`Filter ${noun}`}
          isLabelHidden
          placeholder={`Filter ${noun}...`}
          value={query}
          hasClear
          onChange={onQuery}
        />
      </span>
      {extra}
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
