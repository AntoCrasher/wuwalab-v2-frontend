import { useLocation, useParams } from 'react-router-dom'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { AdminBack, AdminPage, LoadGate, useJson } from '@/ui'
import type { VerificationDetail } from './verification/verificationTypes'
import { VerificationView } from './verification/VerificationView'
import './lookup.css'
import './verification/verification.css'

/** One rotation a moderator is checking. */
export function VerificationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state } = useLocation() as { state: { list?: string } | null }
  const rotation = useJson<VerificationDetail>(`/api/moderator/verification/${id}`)
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <AdminPage>
      <AdminBack to={`/moderator/verification${state?.list ?? ''}`} label="Rotation Verification" />
      <LoadGate loaded={rotation}>
        {(loaded) => (
          <LoadGate loaded={roster}>
            {(cast) => <VerificationView key={loaded.id} initial={loaded} roster={cast} />}
          </LoadGate>
        )}
      </LoadGate>
    </AdminPage>
  )
}
