import { Button, Chip } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import type { Cast } from '../shared/cast'
import type { KitLists } from '../useKitLists'
import { ConditionPick } from './ConditionPick'
import { CONDITIONS, isFiltering, NO_FILTER, type LoadoutFilter } from './loadoutFilter'

type Props = {
  rows: LookupRow[]
  cast: Cast
  lists: KitLists
  filter: LoadoutFilter
  onFilter: (next: LoadoutFilter) => void
}

/** v1's loadout conditions: a dropdown each, then the members whose main echo is never cast. */
export function LoadoutConditions({ rows, cast, lists, filter, onFilter }: Props) {
  return (
    <div className="lookup-conditions">
      {CONDITIONS.map((key) => (
        <ConditionPick
          key={key}
          condition={key}
          rows={rows}
          cast={cast}
          lists={lists}
          value={filter[key]}
          onChange={(value) => onFilter({ ...filter, [key]: value })}
        />
      ))}
      <Chip
        size="md"
        label="Echo cast ×0"
        tooltip="Members whose main echo none of their rows cast"
        isOn={filter.uncast}
        onToggle={() => onFilter({ ...filter, uncast: !filter.uncast })}
      />
      {isFiltering(filter) && (
        <Button variant="ghost" size="md" label="Clear" onClick={() => onFilter(NO_FILTER)} />
      )}
    </div>
  )
}
