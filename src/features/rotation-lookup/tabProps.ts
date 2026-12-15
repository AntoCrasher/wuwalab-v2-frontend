import type { Calculations } from '@/ui'
import type { LookupRow } from './lookupTypes'
import type { Cast } from './shared/cast'
import type { LookupFilterState } from './shared/useLookupFilters'

/** What every tab of the page is given. */
export type TabProps = {
  rows: LookupRow[]
  filters: LookupFilterState
  cast: Cast
  calculations: Calculations
  reload: () => void
  /** a rotation as the server answered it after a change */
  onRow: (row: LookupRow) => void
}
