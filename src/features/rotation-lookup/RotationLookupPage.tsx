import type { RosterCharacter } from '@/lib/rosterTypes'
import { AdminBack, AdminPage, LoadGate, PageHeader, useJson } from '@/ui'
import { LookupTabs } from './LookupTabs'
import type { LookupRow } from './lookupTypes'
import './lookup.css'
import './lookupTabs.css'

/** v1's Rotation Lookup: every rotation's figures, the ones holding a row, and their timing and teams side by side. */
export function RotationLookupPage() {
  const rotations = useJson<LookupRow[]>('/api/admin/lookup/rotations')
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <AdminPage>
      <AdminBack />
      <PageHeader kicker="Admin · Rotations" title="Rotation Lookup">
        Every rotation with its figures and dates, the ones holding a row or a cancel, and their timing
        settings and teams side by side.
      </PageHeader>
      <LoadGate loaded={rotations}>
        {(list) => (
          <LoadGate loaded={roster}>{(cast) => <LookupTabs initial={list} roster={cast} />}</LoadGate>
        )}
      </LoadGate>
    </AdminPage>
  )
}
