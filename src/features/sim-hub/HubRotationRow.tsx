import type { Publishing } from '@/ui'
import { HubRowActions } from './HubRowActions'
import { HubRowDps, HubRowId, HubRowLabel } from './HubRowParts'
import { HubRowRename } from './HubRowRename'
import { fmtTime, verifiedHint, type HubRotation } from './simHubFormat'
import type { HubRename } from './useHubRename'
import type { HubRowHandlers } from './useHubRowActions'

type Props = {
  rotation: HubRotation
  types: string[]
  busy: boolean
  rename: HubRename
  actions: HubRowHandlers
  publishing: Publishing
}

/** v1's HubRotationRow: the id, the type and extra info or the rename form, the figures, the hover strip. */
export function HubRotationRow({ rotation, types, busy, rename, actions, publishing }: Props) {
  const editing = rename.editingId === rotation.id
  return (
    <div className={rotation.failures.length > 0 ? 'hubr-row is-failed' : 'hubr-row'}>
      <HubRowId id={rotation.id} verified={verifiedHint(rotation)} />
      {editing ? (
        <HubRowRename rotation={rotation} types={types} busy={busy} rename={rename} />
      ) : (
        <HubRowLabel rotation={rotation} />
      )}
      <span className="hubr-time">{fmtTime(rotation)}</span>
      <span className="hubr-date">{new Date(rotation.updatedAt).toLocaleDateString()}</span>
      <HubRowDps rotation={rotation} />
      {!editing && (
        <HubRowActions
          rotation={rotation}
          busy={busy}
          rename={rename}
          actions={actions}
          publishing={publishing}
        />
      )}
    </div>
  )
}
