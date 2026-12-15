import { Badge } from '@/ui'
import type { ListedRow } from '../lookupTypes'
import { teamOf, type Cast } from './cast'
import { TeamName } from './TeamName'

type Props = { row: ListedRow; cast: Cast; onOpen: (id: number) => void }

/** v1's Info cell: the team's names, then the type, the extra info and the state when it is not simply published; opens the rotation's dialog. */
export function InfoCell({ row, cast, onOpen }: Props) {
  return (
    <button type="button" className="lookup-info" onClick={() => onOpen(row.id)}>
      <TeamName team={teamOf(row, cast)} />
      <span className="wl-meta">
        {row.type !== null && <span className="wl-meta-type">{row.type}</span>}
        {row.extraInfo !== null && <span className="wl-meta-tag">{row.extraInfo}</span>}
        {row.state !== 'published' && (
          <span className="lookup-state">
            <Badge variant={row.state === 'draft' ? 'neutral' : 'blue'} label={row.state} />
          </span>
        )}
      </span>
    </button>
  )
}
