import { Button } from '@/ui'
import { HubRowDps, HubRowId, HubRowLabel } from '../HubRowParts'
import { fmtTime, verifiedHint } from '../simHubFormat'
import { daysLeftClass, daysLeftText, type DeletedRotation } from './deletedRotations'

type Props = {
  rotation: DeletedRotation
  busy: boolean
  onRestore: (id: number) => Promise<void>
  onRemove: (id: number) => Promise<void>
}

/** A deleted rotation as the hub shows one, with the days it has left and its way back on hover. */
export function DeletedRow({ rotation, busy, onRestore, onRemove }: Props) {
  const { id, daysLeft, deletedAt } = rotation
  return (
    <div className="hubr-row">
      <HubRowId id={id} verified={verifiedHint(rotation)} />
      <HubRowLabel
        rotation={rotation}
        note={<span className={daysLeftClass(daysLeft)}>{daysLeftText(daysLeft)}</span>}
      />
      <span className="hubr-time">{fmtTime(rotation)}</span>
      <span className="hubr-date">{new Date(deletedAt).toLocaleDateString()}</span>
      <HubRowDps rotation={rotation} />
      <span className="hubr-acts">
        <Button
          size="sm"
          label="Restore"
          tooltip="Back into your rotations, as it was"
          isDisabled={busy}
          onClick={() => void onRestore(id)}
        />
        <Button
          size="sm"
          variant="destructive"
          label="Delete permanently"
          tooltip="Gone for good, with its results"
          isDisabled={busy}
          onClick={() => void onRemove(id)}
        />
      </span>
    </div>
  )
}
