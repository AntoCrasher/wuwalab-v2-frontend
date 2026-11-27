import type { ReactNode } from 'react'
import { Link } from '../Link'
import { useBuffNames } from './useBuffNames'
import './buffIdRow.css'

/**
 * A buff by id: the id (a link to the buff catalog), then its catalog name and effect when it has them, and an
 * optional action at the end (the fight buffs' Remove).
 */
export function BuffIdRow({ id, action }: { id: number; action?: ReactNode }) {
  const named = useBuffNames()[String(id)]
  return (
    <div className="buff-id-row">
      <Link href={`/admin/buffs?id=${id}`}>
        <span className="buff-id">{id}</span>
      </Link>
      <span className="buff-id-name">{named?.name ?? ''}</span>
      <span className="buff-id-effect">{named?.effect ?? ''}</span>
      {action ?? <span />}
    </div>
  )
}
