import { useEffect, useState } from 'react'
import { fetchSetRotations, type SetRotation } from '@/lib/echo/echoSetApi'
import { EmptyNote, Link } from '@/ui'

/** v1's Rotations: the rotations with a member tied to the set, each saying whether its copy is the set's current one. */
export function SetRotations({ id }: { id: number }) {
  const [rotations, setRotations] = useState<SetRotation[] | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  useEffect(() => {
    fetchSetRotations(id)
      .then(setRotations)
      .catch((error: unknown) => setFailed(error instanceof Error ? error.message : String(error)))
  }, [id])
  if (failed !== null) {
    return <EmptyNote>Could not list the rotations: {failed}</EmptyNote>
  }
  if (rotations === null) {
    return null
  }
  if (rotations.length === 0) {
    return <EmptyNote>No rotation uses this set.</EmptyNote>
  }
  return (
    <ul className="eset-rotations">
      {rotations.map((one) => (
        <li key={one.id}>
          <Link href={`/sim/${one.id}`}>
            Rotation {one.id}
            {one.type === null ? '' : ` · ${one.type}`}
            {one.extraInfo === null ? '' : ` · ${one.extraInfo}`}
          </Link>
          <span className="eset-rotation-state">{one.current ? 'current' : 'refreshed when opened'}</span>
        </li>
      ))}
    </ul>
  )
}
