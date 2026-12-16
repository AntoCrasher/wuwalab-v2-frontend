import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { v1RotationPath, type V1Detail } from '@/lib/unmigrated'
import { AdminBack, LoadGate, useFitToWidth, useJson, useSiteCharacters, type Loaded } from '@/ui'
import { V1Changes } from './V1Changes'
import { V1Header } from './V1Header'
import { V1Side } from './V1Side'
import { V1Table } from './V1Table'
import { V1Team } from './V1Team'
import '../sim.css'
import '../simHead.css'
import '../table/simCells.css'
import '../table/cancelDrop.css'
import '../side/simSide.css'
import '../view/view.css'
import './v1Rotation.css'

const DESIGN_WIDTH = 1950

function View({ initial, roster }: { initial: V1Detail; roster: RosterCharacter[] }) {
  const [rotation, setRotation] = useState(initial)
  const characters = useSiteCharacters(roster)
  const byId = useMemo(() => new Map(characters.map((one) => [one.id, one])), [characters])
  return (
    <>
      <AdminBack to="/sim?tab=unmigrated" label="Unmigrated rotations" />
      <V1Header rotation={rotation} />
      <V1Team team={rotation.team} byId={byId} />
      {rotation.change !== null && (
        <V1Changes id={rotation.id} change={rotation.change} byId={byId} onChecked={setRotation} />
      )}
      <div className="sim-work">
        <V1Table actions={rotation.actions} byId={byId} />
        <V1Side rotation={rotation} />
      </div>
    </>
  )
}

/** A rotation as v1 published it, in the read-only rotation page's look: what there is to port, or what a ported one came from. */
export function V1RotationView({ rotation }: { rotation: Loaded<V1Detail> }) {
  useFitToWidth(DESIGN_WIDTH)
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <div className="container sim-editor v1-page">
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
