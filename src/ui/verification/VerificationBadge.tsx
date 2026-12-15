import type { VerificationState } from '@/lib/verification'
import { Badge } from '../Badge'

const SHOWN = {
  none: { variant: 'neutral', label: 'not requested' },
  requested: { variant: 'warning', label: 'requested' },
  verified: { variant: 'green', label: 'verified' },
  declined: { variant: 'error', label: 'declined' },
} as const satisfies Record<VerificationState, { variant: string; label: string }>

/** A rotation's verification state as a badge, in v1's colors. */
export function VerificationBadge({ state }: { state: VerificationState }) {
  return <Badge {...SHOWN[state]} />
}
