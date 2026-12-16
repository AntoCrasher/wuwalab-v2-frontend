import { failuresText } from '@/lib/calculations'
import { Badge, Tooltip } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { isChanged } from '../outdated/findings'
import type { Cast } from './cast'
import { EnergyTag } from './EnergyTag'
import { StandingTags } from './StandingTags'

/** v1's tags of a rotation, in its order: how it stands, its Energy Regen, outdated numbers, a failed calculation. */
export function RowTags({ row, cast }: { row: LookupRow; cast: Cast }) {
  return (
    <>
      <StandingTags row={row} />
      <EnergyTag row={row} cast={cast} />
      {isChanged(row) && (
        <Tooltip
          content="The engine gives other numbers now: recalculate it to update them"
          hasHoverIndication={false}
        >
          <Badge variant="purple" label="outdated" />
        </Tooltip>
      )}
      {row.failures.length > 0 && (
        <Tooltip content={failuresText(row.failures)} hasHoverIndication={false}>
          <Badge variant="error" label="failed" />
        </Tooltip>
      )}
    </>
  )
}
