import { MigratedBadge, UnmigratedBadge, VerificationBadge } from '@/ui'

/** A v1 rotation's tags: verified there, and ported or not yet. */
export function UnmigratedTags({ verified, ported }: { verified: boolean; ported: boolean }) {
  return (
    <>
      {verified && <VerificationBadge state="verified" />}
      {ported ? <MigratedBadge /> : <UnmigratedBadge />}
    </>
  )
}
