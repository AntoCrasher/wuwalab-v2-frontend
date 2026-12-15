import { Button, type Publishing } from '@/ui'
import type { HubRotation } from './simHubFormat'

type Props = { rotation: HubRotation; busy: boolean; publishing: Publishing }

/** v1's HubPublishButton and Unpublish, each for whoever may. A published rotation with no edits has nothing to publish. */
export function HubPublishButtons({ rotation, busy, publishing }: Props) {
  const { access, state } = rotation
  const running = publishing.busyId === rotation.id
  return (
    <>
      {access.publish && state !== 'published' && (
        <Button
          size="sm"
          variant={running ? 'accent' : 'secondary'}
          label={running ? 'Publishing…' : state === 'edited' ? 'Republish' : 'Publish'}
          tooltip="Recalculate the rotation and publish it as it is now"
          isDisabled={busy || publishing.busyId !== null}
          onClick={() => void publishing.publish(rotation.id)}
        />
      )}
      {access.unpublish && state !== 'draft' && (
        <Button
          size="sm"
          label="Unpublish"
          tooltip="Remove the published copy, keep the rotation"
          isDisabled={busy || publishing.busyId !== null}
          onClick={() => void publishing.unpublish(rotation.id)}
        />
      )}
    </>
  )
}
