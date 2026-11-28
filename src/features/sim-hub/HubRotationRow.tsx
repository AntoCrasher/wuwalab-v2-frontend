import { Tooltip } from '@/ui'
import { HubRowActions } from './HubRowActions'
import { HubRowRename } from './HubRowRename'
import { fmtNum, fmtTime, rowDps, type HubRotation } from './simHubFormat'
import type { HubRename } from './useHubRename'
import type { HubRowHandlers } from './useHubRowActions'

function HubRowDps({ rotation }: { rotation: HubRotation }) {
  const value = rowDps(rotation)
  const figure = (
    <span className={rotation.result?.stale === true ? 'hubr-dps hubr-dps--stale' : 'hubr-dps'}>
      {fmtNum(value)}
    </span>
  )
  return value === null ? (
    figure
  ) : (
    <Tooltip content={`${Math.round(value).toLocaleString('en-US')} DPS`}>{figure}</Tooltip>
  )
}

/** v1's HubRowLabel: the type and the extra info. The row opens nothing: only its Edit button goes to the editor. */
function HubRowLabel({ rotation }: { rotation: HubRotation }) {
  const extraInfo = rotation.extraInfo ?? ''
  return (
    <>
      <span className="hubr-name">{rotation.type ?? <span className="hub-dim">-</span>}</span>
      <span className="hubr-sub">
        {extraInfo}
        {rotation.result?.stale === true && (
          <span className="hubr-stale-note">{extraInfo === '' ? '' : ' · '}edited since calc</span>
        )}
      </span>
    </>
  )
}

type Props = {
  rotation: HubRotation
  types: string[]
  busy: boolean
  rename: HubRename
  actions: HubRowHandlers
}

/** v1's HubRotationRow: the id, the type and extra info or the rename form, the figures, the hover strip. */
export function HubRotationRow({ rotation, types, busy, rename, actions }: Props) {
  const editing = rename.editingId === rotation.id
  return (
    <div className="hubr-row">
      <span className="hubr-id">#{rotation.id}</span>
      {editing ? (
        <HubRowRename rotation={rotation} types={types} busy={busy} rename={rename} />
      ) : (
        <HubRowLabel rotation={rotation} />
      )}
      <span className="hubr-time">{fmtTime(rotation)}</span>
      <span className="hubr-date">{new Date(rotation.updatedAt).toLocaleDateString()}</span>
      <HubRowDps rotation={rotation} />
      {!editing && <HubRowActions rotation={rotation} busy={busy} rename={rename} actions={actions} />}
    </div>
  )
}
