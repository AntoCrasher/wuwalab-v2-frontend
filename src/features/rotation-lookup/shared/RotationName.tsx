import { Link } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { teamOf, type Cast } from './cast'
import { TeamName } from './TeamName'

/** How the calculation panels name a rotation: its id and team, linked to the sim. */
export function RotationName({ id, rows, cast }: { id: number; rows: LookupRow[]; cast: Cast }) {
  const row = rows.find((one) => one.id === id)
  return (
    <Link href={`/sim/${id}`} className="lookup-name">
      <span className="wl-mono-dim">#{id}</span>
      {row !== undefined && <TeamName team={teamOf(row, cast)} />}
    </Link>
  )
}
