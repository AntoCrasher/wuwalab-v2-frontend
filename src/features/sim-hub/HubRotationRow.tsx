import { authorsText } from '@/lib/authors'
import { Tooltip, type Publishing } from '@/ui'
import { HubRowActions } from './HubRowActions'
import { HubRowRename } from './HubRowRename'
import { dpsOf, fmtNum, fmtTime, isVerified, rowDps, type HubRotation } from './simHubFormat'
import type { HubRename } from './useHubRename'
import type { HubRowHandlers } from './useHubRowActions'

function HubRowDps({ rotation }: { rotation: HubRotation }) {
  const value = rowDps(rotation)
  const figure = (
    <span className={rotation.state === 'edited' ? 'hubr-dps hubr-dps--edited' : 'hubr-dps'}>
      {fmtNum(value)}
    </span>
  )
  return value === null ? (
    figure
  ) : (
    <Tooltip
      content={`${Math.round(value).toLocaleString('en-US')}${rotation.state === 'draft' ? '' : ' published'} DPS`}
    >
      {figure}
    </Tooltip>
  )
}

/** v1's HubRowLabel: the type, the extra info and the authors. The row opens nothing: only its Edit button goes to the editor. */
function HubRowLabel({ rotation }: { rotation: HubRotation }) {
  const by = authorsText(rotation.authors)
  const facts = [rotation.extraInfo ?? '', by === '' ? '' : `By ${by}`]
    .filter((fact) => fact !== '')
    .join(' · ')
  return (
    <>
      <span className="hubr-name">{rotation.type ?? <span className="hub-dim">-</span>}</span>
      <span className="hubr-sub">
        {facts}
        {rotation.state === 'edited' && (
          <span className="hubr-edited-note">
            {facts === '' ? '' : ' · '}edits {fmtNum(dpsOf(rotation.result))} not published
          </span>
        )}
      </span>
      {rotation.owner !== undefined && (
        <span className="hubr-owner">{rotation.owner === null ? 'System' : rotation.owner.displayName}</span>
      )}
    </>
  )
}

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
    <div className="hubr-row">
      <span className="hubr-id">
        #{rotation.id}
        {isVerified(rotation) && (
          <Tooltip content="Verified by a moderator">
            <span className="hubr-verified">✓</span>
          </Tooltip>
        )}
      </span>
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
