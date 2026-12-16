import { Badge } from '../Badge'
import { Tooltip } from '@astryxdesign/core/Tooltip'

/** The mark of a rotation that is only on v1 so far. */
export function UnmigratedBadge() {
  return (
    <Tooltip content="From v1, not ported to v2 yet" hasHoverIndication={false}>
      <Badge variant="cyan" label="unmigrated" />
    </Tooltip>
  )
}
