import type { Verification } from '@/lib/verification'
import { Badge, Tooltip, VerificationBadge } from '@/ui'
import type { ListedRow } from '../lookupTypes'

const HINTS = {
  draft: 'Never published',
  edited: 'Changed since it was published: the published copy is still the one shown',
}

/** The state of a rotation that is not simply published. */
export function StateTag({ row: { state } }: { row: ListedRow }) {
  return state === 'published' ? null : (
    <Tooltip content={HINTS[state]} hasHoverIndication={false}>
      <Badge variant={state === 'draft' ? 'neutral' : 'blue'} label={state} />
    </Tooltip>
  )
}

/** How a rotation stands: verified, and its state when it is not simply published. */
export function StandingTags({ row }: { row: ListedRow & { verification: Verification } }) {
  return (
    <>
      {row.verification.state === 'verified' && <VerificationBadge state="verified" />}
      <StateTag row={row} />
    </>
  )
}
