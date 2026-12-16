import type { CSSProperties } from 'react'
import { CharacterThumb, List, ListItem, SegmentedControl, SegmentedControlItem } from '@/ui'
import type { RailGroup, RailSort, TeamRow } from './simHubFormat'

type Props = {
  groups: RailGroup<TeamRow>[]
  total: number
  selected: number | 'all'
  onPick: (lead: number | 'all') => void
  sort: RailSort
  onSort: (next: RailSort) => void
}

const count = (n: number) => <span className="char-rail-count">{n}</span>

/** v1's HubRail and CharacterRailList: Count / Version, All, then one row per character with their count. */
export function HubRail({ groups, total, selected, onPick, sort, onSort }: Props) {
  return (
    <div className="hub-rail">
      <span className="hub-rail-sort">
        <SegmentedControl
          label="Character order"
          size="sm"
          layout="fill"
          value={sort}
          onChange={(value) => onSort(value as RailSort)}
        >
          <SegmentedControlItem value="count" label="Count" />
          <SegmentedControlItem value="version" label="Version" />
        </SegmentedControl>
      </span>
      <List className="char-rail" density="compact">
        <ListItem
          className="char-rail-item char-rail-item--all"
          label="All"
          isSelected={selected === 'all'}
          endContent={count(total)}
          onClick={() => onPick('all')}
        />
        {groups.map(({ lead, rows }) => (
          <ListItem
            key={lead.id}
            className="char-rail-item"
            style={{ '--cc': lead.color } as CSSProperties}
            label={lead.railName}
            isSelected={selected === lead.id}
            startContent={<CharacterThumb character={lead} className="char-rail-thumb" />}
            endContent={count(rows.length)}
            onClick={() => onPick(lead.id)}
          />
        ))}
      </List>
    </div>
  )
}
