import { Button, type Publishing } from '@/ui'
import { HubPublishButtons } from './HubPublishButtons'
import type { HubRotation } from './simHubFormat'
import type { HubRename } from './useHubRename'
import type { HubRowHandlers } from './useHubRowActions'

type Props = {
  rotation: HubRotation
  busy: boolean
  rename: HubRename
  actions: HubRowHandlers
  publishing: Publishing
}

/** v1's HubRowActions, shown on hover: edit, publish, rename, copy, delete, each only for whoever may. */
export function HubRowActions({ rotation, busy, rename, actions, publishing }: Props) {
  return (
    <span className="hubr-acts">
      <Button size="sm" label="Edit" href={`/sim/${rotation.id}`} />
      {rotation.state !== 'draft' && (
        <Button size="sm" label="View" tooltip="Open the published page" href={`/rotation/${rotation.id}`} />
      )}
      <HubPublishButtons rotation={rotation} busy={busy} publishing={publishing} />
      {rotation.access.edit && (
        <Button
          size="sm"
          label="Rename"
          tooltip="Change the type and name - nothing is recalculated"
          isDisabled={busy}
          onClick={() => rename.openRename(rotation)}
        />
      )}
      <Button
        size="sm"
        label="Copy"
        tooltip="Duplicate as a new unpublished rotation"
        isDisabled={busy}
        onClick={() => void actions.duplicate(rotation.id)}
      />
      {rotation.access.own && (
        <Button
          size="sm"
          variant="destructive"
          label="✕"
          tooltip="Delete"
          isDisabled={busy}
          onClick={() => void actions.remove(rotation.id)}
        />
      )}
    </span>
  )
}
