import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { RosterCharacter } from '@/lib/rosterTypes'
import type { SimCharacter } from '@/lib/sim/simTypes'
import { v1RotationPath, type V1Detail, type V1Hits } from '@/lib/unmigrated'
import { AdminBack, LoadGate, useFitToWidth, useJson, useSiteCharacters, type Loaded } from '@/ui'
import { useSimLists, type Lists } from '../useSimLists'
import { ViewBody } from '../view/ViewBody'
import { V1Changes } from './V1Changes'
import { V1Strip } from './V1Header'
import { openOf } from './v1Run'
import '../sim.css'
import '../table/rowNotes.css'
import '../table/simCells.css'
import '../timeline/simDock.css'
import '../simHead.css'
import '../table/simHits.css'
import '../side/simSide.css'
import '../simToolbar.css'
import '../table/simEdit.css'
import '../table/cancelDrop.css'
import '../view/view.css'
import '../view/viewFrame.css'
import '../view/viewRows.css'
import '../view/viewPhone.css'
import './v1Rotation.css'

const DESIGN_WIDTH = 1950

type Data = { roster: RosterCharacter[]; characters: SimCharacter[]; lists: Lists; hits: V1Hits }

/** v1's strip and change list, then the read-only rotation page itself on v1's stored data. */
function View({ initial, data }: { initial: V1Detail; data: Data }) {
  const [rotation, setRotation] = useState(initial)
  const cast = useSiteCharacters(data.roster)
  const byId = useMemo(() => new Map(cast.map((one) => [one.id, one])), [cast])
  const opened = useMemo(() => openOf(rotation, data.hits), [rotation, data.hits])
  return (
    <>
      <AdminBack to="/sim?tab=unmigrated" label="Unmigrated rotations" />
      <V1Strip rotation={rotation} />
      {rotation.change !== null && (
        <V1Changes id={rotation.id} change={rotation.change} byId={byId} onChecked={setRotation} />
      )}
      <ViewBody opened={opened} characters={data.characters} lists={data.lists} />
    </>
  )
}

/** Everything the page reads, loaded before it draws: nothing opens on a loading screen afterwards. */
function Opening({ initial }: { initial: V1Detail }) {
  const roster = useJson<RosterCharacter[]>('/api/characters')
  const characters = useJson<SimCharacter[]>('/api/engine/characters')
  const lists = useSimLists()
  const hits = useJson<V1Hits>(`${v1RotationPath(initial.id)}/hits`)
  return (
    <LoadGate loaded={roster}>
      {(cast) => (
        <LoadGate loaded={characters}>
          {(list) => (
            <LoadGate loaded={lists}>
              {(gear) => (
                <LoadGate loaded={hits}>
                  {(details) => (
                    <View
                      initial={initial}
                      data={{ roster: cast, characters: list, lists: gear, hits: details }}
                    />
                  )}
                </LoadGate>
              )}
            </LoadGate>
          )}
        </LoadGate>
      )}
    </LoadGate>
  )
}

/** A rotation as v1 published it, on the read-only rotation page: what there is to port, or what a ported one came from. */
export function V1RotationView({ rotation }: { rotation: Loaded<V1Detail> }) {
  useFitToWidth(DESIGN_WIDTH)
  return (
    <div className="container sim-editor rot-view-root v1-page">
      <LoadGate loaded={rotation}>{(loaded) => <Opening key={loaded.id} initial={loaded} />}</LoadGate>
    </div>
  )
}

/** /sim/:id/v1: a ported rotation's too. */
export function V1RotationPage() {
  const { id = '' } = useParams()
  return <V1RotationView rotation={useJson<V1Detail>(v1RotationPath(Number(id)))} />
}
