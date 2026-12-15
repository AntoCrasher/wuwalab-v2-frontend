import type { RosterCharacter } from '@/lib/rosterTypes'
import { VERIFICATION_LISTS } from '@/lib/verification'
import { AdminPage, LoadGate, PageHeader, useJson } from '@/ui'
import { VerificationBoard } from './verification/VerificationBoard'
import type { VerificationLists } from './verification/verificationTypes'
import './lookup.css'
import './lookupTabs.css'
import './verification/verification.css'

/** v1's Rotation Verification, for moderators. */
export function VerificationPage() {
  const lists = useJson<VerificationLists>(VERIFICATION_LISTS)
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <AdminPage>
      <PageHeader kicker="Moderator" title="Rotation Verification">
        Published rotations to check against their video, and the ones already judged.
      </PageHeader>
      <LoadGate loaded={lists}>
        {(all) => (
          <LoadGate loaded={roster}>{(cast) => <VerificationBoard initial={all} roster={cast} />}</LoadGate>
        )}
      </LoadGate>
    </AdminPage>
  )
}
