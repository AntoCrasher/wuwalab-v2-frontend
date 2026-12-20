import { authorsText } from '@/lib/authors'
import type { V1Rotation } from '@/lib/unmigrated'
import { Badge, Button, PortButton, Tooltip, UnmigratedBadge } from '@/ui'
import { HubRowId } from '../HubRowParts'
import { HubTeamHeader } from '../HubTeamHeader'
import { fmtNum, framesText, type HubComp } from '../simHubFormat'

function factsText({ extraInfo, authors }: V1Rotation): string {
  const by = authorsText(authors)
  return [extraInfo ?? '', by === '' ? '' : `By ${by}`].filter((fact) => fact !== '').join(' · ')
}

function Dps({ value }: { value: number | null }) {
  const figure = <span className="hubr-dps">{fmtNum(value)}</span>
  return value === null ? (
    figure
  ) : (
    <Tooltip content={`${Math.round(value).toLocaleString('en-US')} DPS on v1`}>{figure}</Tooltip>
  )
}

/** A rotation of v1's as the hub shows one, with v1's figures; it opens to read only. */
function UnmigratedRow({ rotation, changed }: { rotation: V1Rotation; changed: boolean }) {
  const { id, type, owner, numbers, updatedAt, verified } = rotation
  return (
    <div className="hubr-row">
      <HubRowId id={id} verified={verified ? 'Verified on v1' : null} />
      <span className="hubr-name">{type ?? <span className="hub-dim">-</span>}</span>
      <span className="hubr-tag">
        {changed ? <Badge variant="warning" label="changed on v1" /> : <UnmigratedBadge />}
      </span>
      <span className="hubr-sub">{factsText(rotation)}</span>
      {owner !== undefined && <span className="hubr-owner">{owner?.displayName ?? 'System'}</span>}
      <span className="hubr-time">{framesText(numbers?.durationFrames ?? 0)}</span>
      <span className="hubr-date">{new Date(updatedAt).toLocaleDateString()}</span>
      <Dps value={numbers?.dps ?? null} />
      <span className="hubr-acts">
        <Button size="sm" label="Open" tooltip="What it was on v1" href={`/sim/${id}/v1`} />
        {!changed && <PortButton id={id} />}
      </span>
    </div>
  )
}

type Props = {
  comps: HubComp<V1Rotation>[]
  /** ported ones v1 published differently since, not ones left to port */
  changed: boolean
}

/** v1's rotations under their teams. */
export function UnmigratedRows({ comps, changed }: Props) {
  return comps.map(({ key, team, rows }) => (
    <div key={key}>
      <HubTeamHeader team={team} />
      {rows.map((rotation) => (
        <UnmigratedRow key={rotation.id} rotation={rotation} changed={changed} />
      ))}
    </div>
  ))
}
