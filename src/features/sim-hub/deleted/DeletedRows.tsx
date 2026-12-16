import { Button, EmptyPanel } from '@/ui'
import { HubTeamHeader } from '../HubTeamHeader'
import type { HubComp } from '../simHubFormat'
import type { DeletedRotation } from './deletedRotations'
import { DeletedRow } from './DeletedRow'
import type { DeletedActions } from './useDeletedActions'

type Props = {
  comps: HubComp<DeletedRotation>[]
  actions: DeletedActions
  query: string
  onClear: () => void
}

/** The deleted rotations under their teams, or why there are none. */
export function DeletedRows({ comps, actions, query, onClear }: Props) {
  if (actions.rows.length === 0) {
    return <EmptyPanel title="Nothing deleted" detail="This is where a deleted rotation waits." />
  }
  if (comps.length === 0) {
    return (
      <EmptyPanel
        title="No rotations found"
        detail={`No deleted rotation matches "${query.trim()}".`}
        action={<Button size="sm" label="Clear search" onClick={onClear} />}
      />
    )
  }
  return comps.map(({ key, team, rows }) => (
    <div key={key}>
      <HubTeamHeader team={team} />
      {rows.map((rotation) => (
        <DeletedRow
          key={rotation.id}
          rotation={rotation}
          busy={actions.busyId === rotation.id}
          onRestore={actions.restore}
          onRemove={actions.remove}
        />
      ))}
    </div>
  ))
}
