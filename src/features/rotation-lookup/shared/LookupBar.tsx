import type { ReactNode } from 'react'
import { Button, TextInput } from '@/ui'
import { Tally } from './Tally'
import type { LookupFilterState } from './useLookupFilters'

type Props = {
  filters: LookupFilterState
  onReload: () => void
  /** what is ticked; left out where a tab picks no rows */
  selected?: number
  shown: number
  /** the rows found in all, on the Rows tab */
  matches?: number
  children?: ReactNode
}

/** v1's bar over the table: the search, Refresh, the tab's own buttons or note, and the tally at the end. */
export function LookupBar({ filters, onReload, selected = 0, shown, matches, children }: Props) {
  return (
    <div className="lookup-bar">
      <div className="lookup-search">
        <TextInput
          label="Search"
          isLabelHidden
          size="sm"
          value={filters.query}
          placeholder="Search id, type, info, character, author, calcer"
          onChange={filters.setQuery}
        />
      </div>
      <Button
        variant="ghost"
        size="sm"
        label="Refresh"
        tooltip="Load every rotation again"
        onClick={onReload}
      />
      {children}
      <Tally
        parts={[
          { count: shown, one: 'rotation', many: 'rotations' },
          ...(matches === undefined ? [] : [{ count: matches, one: 'match', many: 'matches' }]),
          ...(selected > 0 ? [{ count: selected, one: 'selected', many: 'selected' }] : []),
        ]}
      />
    </div>
  )
}
