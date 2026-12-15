import { useState } from 'react'
import { useParams } from 'react-router-dom'
import type { SimCharacter } from '@/lib/sim/simTypes'
import { isPhone } from '@/lib/touchDevice'
import { LoadFailed, LoadGate, Loading, StatusPage, useFitToWidth, useJson } from '@/ui'
import { useSimLists } from '../useSimLists'
import { usePublished, type OpenRotation } from './usePublished'
import { ViewBody } from './ViewBody'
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
import './view.css'
import './viewFrame.css'
import './viewRows.css'
import './viewPhone.css'

const DESIGN_WIDTH = 1950

function Missing() {
  return (
    <StatusPage
      mark="404"
      kicker="Rotation not found"
      headline="No such rotation."
      detail="It was never published, or the address is wrong."
      actions={[{ label: 'Characters', to: '/characters' }]}
    />
  )
}

function Outdated() {
  return (
    <StatusPage
      mark="!"
      kicker="Needs recalculation"
      headline="This rotation needs to be recalculated."
      detail="Its result was calculated by an older version of the simulator. It can be viewed again once it has been recalculated."
      actions={[{ label: 'Characters', to: '/characters' }]}
    />
  )
}

/** The page with its lists: the same ones the sim loads. */
function Viewer({ opened }: { opened: OpenRotation }) {
  const [phone] = useState(isPhone)
  useFitToWidth(phone ? null : DESIGN_WIDTH)
  const characters = useJson<SimCharacter[]>('/api/engine/characters')
  const lists = useSimLists()
  return (
    <div className={`container sim-editor rot-view-root${phone ? ' is-phone' : ''}`}>
      <LoadGate loaded={characters}>
        {(list) => (
          <LoadGate loaded={lists}>
            {(gear) => <ViewBody opened={opened} characters={list} lists={gear} />}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}

function Opening({ id }: { id: number }) {
  const opened = usePublished(id)
  switch (opened.state) {
    case 'loading':
      return <Loading />
    case 'missing':
      return <Missing />
    case 'outdated':
      return <Outdated />
    case 'error':
      return <LoadFailed message={opened.message} />
    case 'ready':
      return <Viewer opened={opened} />
  }
}

/** A published rotation to read only (`/rotation/:id`), for anyone: its stored run, with the figures of the echoes picked. */
export function RotationViewPage() {
  const { id = '' } = useParams()
  return /^\d+$/.test(id) ? <Opening key={id} id={Number(id)} /> : <Missing />
}
