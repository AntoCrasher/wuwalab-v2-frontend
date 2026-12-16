import { UnmigratedBadge, VerificationBadge } from '@/ui'

/** A v1 rotation's tags: verified there, and not ported yet. */
export function UnmigratedTags({ verified }: { verified: boolean }) {
  return (
    <>
      {verified && <VerificationBadge state="verified" />}
      <UnmigratedBadge />
    </>
  )
}
