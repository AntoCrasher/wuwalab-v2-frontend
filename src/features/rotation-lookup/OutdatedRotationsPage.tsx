import type { RosterCharacter } from '@/lib/rosterTypes'
import { AdminBack, AdminPage, LoadGate, PageHeader, useJson } from '@/ui'
import type { LookupRow } from './lookupTypes'
import { OutdatedBoard } from './outdated/OutdatedBoard'
import './lookup.css'
import './lookupTabs.css'
import './outdated/outdated.css'

/** v1's Outdated Rotations: the stored results that no longer match the engine, until somebody accepts the new ones. */
export function OutdatedRotationsPage() {
  const rotations = useJson<LookupRow[]>('/api/admin/lookup/rotations')
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <AdminPage>
      <AdminBack />
      <PageHeader kicker="Admin · Rotations" title="Outdated Rotations">
        Every rotation&apos;s stored result against what the engine gives now. A check stores nothing;
        Recalculate keeps the new result.
      </PageHeader>
      <LoadGate loaded={rotations}>
        {(list) => (
          <LoadGate loaded={roster}>{(cast) => <OutdatedBoard initial={list} roster={cast} />}</LoadGate>
        )}
      </LoadGate>
    </AdminPage>
  )
}
