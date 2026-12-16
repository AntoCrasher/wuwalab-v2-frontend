import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { v1RotationPath, type V1Detail } from '@/lib/unmigrated'
import {
  AdminBack,
  Button,
  LoadGate,
  PageHeader,
  UnmigratedBadge,
  VerificationBadge,
  useJson,
  useSiteCharacters,
  type Loaded,
} from '@/ui'
import { V1ActionRow } from './V1ActionRow'
import { V1Changes } from './V1Changes'
import { V1Facts } from './V1Facts'
import './v1Rotation.css'

function Head({ rotation }: { rotation: V1Detail }) {
  const { id, type, extraInfo, ported, verified, v1Url } = rotation
  return (
    <div className="v1-head">
      <PageHeader kicker="From v1" title={`Rotation #${id}`}>
        {[type, extraInfo].filter(Boolean).join(' · ') || 'No extra info'}
      </PageHeader>
      <span className="v1-tags">
        {!ported && <UnmigratedBadge />}
        {verified && <VerificationBadge state="verified" />}
      </span>
      <span className="v1-links">
        {ported && <Button size="sm" label="Ported rotation" href={`/sim/${id}`} />}
        <Button size="sm" label="Open on v1 ↗" href={v1Url} target="_blank" />
      </span>
    </div>
  )
}

function View({ initial, roster }: { initial: V1Detail; roster: RosterCharacter[] }) {
  const [rotation, setRotation] = useState(initial)
  const characters = useSiteCharacters(roster)
  const byId = useMemo(() => new Map(characters.map((one) => [one.id, one])), [characters])
  return (
    <>
      <Head rotation={rotation} />
      {rotation.change !== null && (
        <V1Changes id={rotation.id} change={rotation.change} byId={byId} onChecked={setRotation} />
      )}
      <div className="v1-body">
        <section>
          <h2 className="wl-section-title">Actions</h2>
          {rotation.actions.map((action, at) => (
            <V1ActionRow key={at} action={action} byId={byId} />
          ))}
        </section>
        <V1Facts rotation={rotation} byId={byId} />
      </div>
    </>
  )
}

/** A rotation as v1 published it, to read only: what there is to port, or what a ported one came from. */
export function V1RotationView({ rotation }: { rotation: Loaded<V1Detail> }) {
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <div className="container v1-page">
      <AdminBack to="/sim?tab=unmigrated" label="Unmigrated rotations" />
      <LoadGate loaded={rotation}>
        {(loaded) => (
          <LoadGate loaded={roster}>
            {(cast) => <View key={loaded.id} initial={loaded} roster={cast} />}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}

/** /sim/:id/v1: a ported rotation's too. */
export function V1RotationPage() {
  const { id = '' } = useParams()
  return <V1RotationView rotation={useJson<V1Detail>(v1RotationPath(Number(id)))} />
}
