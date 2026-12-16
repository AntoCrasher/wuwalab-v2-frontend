import { useParams } from 'react-router-dom'
import { SimPage } from '@/features/sim/SimPage'
import { V1RotationView } from '@/features/v1-rotation/V1RotationPage'
import { V1_ID_END, v1RotationPath, type V1Detail } from '@/lib/unmigrated'
import { Loading, useJson } from '@/ui'

/** A v1 id: v1's own page until the rotation is ported, the editor from then on (and for one v1 never published). */
function FromV1({ id }: { id: number }) {
  const rotation = useJson<V1Detail>(v1RotationPath(id))
  if (rotation.state === 'loading') {
    return <Loading />
  }
  return rotation.state === 'ready' && !rotation.data.ported ? (
    <V1RotationView rotation={rotation} />
  ) : (
    <SimPage />
  )
}

/** /sim/:id is the editor; v1's ids keep their old address. */
export function RotationEntry() {
  const id = Number(useParams().id)
  return id < V1_ID_END ? <FromV1 key={id} id={id} /> : <SimPage />
}
