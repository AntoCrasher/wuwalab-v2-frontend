import { Button } from '@/ui'
import type { HubRotation } from './simHubFormat'
import type { HubRename } from './useHubRename'
import type { HubRowHandlers } from './useHubRowActions'

type Props = { rotation: HubRotation; busy: boolean; rename: HubRename; actions: HubRowHandlers }

/** v1's HubRowActions, shown on hover: edit, rename, copy, delete. */
export function HubRowActions({ rotation, busy, rename, actions }: Props) {
  return (
    <span className="hubr-acts">
      <Button size="sm" label="Edit" href={`/sim/${rotation.id}`} />
      <Button
        size="sm"
        label="Rename"
        tooltip="Change the type and name - nothing is recalculated"
        isDisabled={busy}
        onClick={() => rename.openRename(rotation)}
      />
      <Button
        size="sm"
        label="Copy"
        tooltip="Duplicate as a new rotation"
        isDisabled={busy}
        onClick={() => void actions.duplicate(rotation.id)}
      />
      <Button
        size="sm"
        variant="destructive"
        label="✕"
        tooltip="Delete"
        isDisabled={busy}
        onClick={() => void actions.remove(rotation.id)}
      />
    </span>
  )
}
