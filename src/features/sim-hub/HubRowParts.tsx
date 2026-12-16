import type { ReactNode } from 'react'
import { authorsText } from '@/lib/authors'
import { failuresText } from '@/lib/calculations'
import { Badge, Tooltip } from '@/ui'
import { dpsOf, fmtNum, rowDps, type HubRotation } from './simHubFormat'

/** The id, with v1's mark on a verified rotation (`verified`: what the mark tells). */
export function HubRowId({ id, verified }: { id: number; verified: string | null }) {
  return (
    <span className="hubr-id">
      #{id}
      {verified !== null && (
        <Tooltip content={verified}>
          <span className="hubr-verified">✓</span>
        </Tooltip>
      )}
    </span>
  )
}

export function HubRowDps({ rotation }: { rotation: HubRotation }) {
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

/** v1's HubRowLabel with a failed mark: the type, the extra info and the authors. The row opens nothing: only its Edit button goes to the editor. `note`: after the facts. */
export function HubRowLabel({ rotation, note }: { rotation: HubRotation; note?: ReactNode }) {
  const by = authorsText(rotation.authors)
  const facts = [rotation.extraInfo ?? '', by === '' ? '' : `By ${by}`]
    .filter((fact) => fact !== '')
    .join(' · ')
  return (
    <>
      <span className="hubr-name">{rotation.type ?? <span className="hub-dim">-</span>}</span>
      {rotation.failures.length > 0 && (
        <span className="hubr-tag">
          <Tooltip content={failuresText(rotation.failures)} hasHoverIndication={false}>
            <Badge variant="error" label="failed" />
          </Tooltip>
        </span>
      )}
      <span className="hubr-sub">
        {facts}
        {rotation.state === 'edited' && (
          <span className="hubr-edited-note">
            {facts === '' ? '' : ' · '}edits {fmtNum(dpsOf(rotation.result))} not published
          </span>
        )}
        {note !== undefined && (facts !== '' || rotation.state === 'edited') && ' · '}
        {note}
      </span>
      {rotation.owner !== undefined && (
        <span className="hubr-owner">{rotation.owner === null ? 'System' : rotation.owner.displayName}</span>
      )}
    </>
  )
}
