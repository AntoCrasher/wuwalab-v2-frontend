import { Badge } from '../Badge'
import { Tooltip } from '@astryxdesign/core/Tooltip'

/** The mark of a v1 rotation that has its v2 rotation. */
export function MigratedBadge() {
  return (
    <Tooltip content="From v1, ported to v2" hasHoverIndication={false}>
      <Badge variant="purple" label="migrated" />
    </Tooltip>
  )
}

/** The mark of a rotation that is only on v1 so far. */
export function UnmigratedBadge() {
  return (
    <Tooltip content="From v1, not ported to v2 yet" hasHoverIndication={false}>
      <Badge variant="cyan" label="unmigrated" />
    </Tooltip>
  )
}
