import { Button, usePublish } from '@/ui'
import { publishButton } from './save/publishButton'
import type { SavedRotation } from './save/useSavedRotation'

/** v1's Publish: unsaved changes are saved first, then the backend checks, recalculates and publishes. */
export function PublishButton({ rotation }: { rotation: SavedRotation }) {
  const publishing = usePublish(rotation.setPublished)
  const shown = publishButton(rotation, publishing.busyId !== null)
  const publish = async () => {
    const id = await rotation.ready()
    if (id !== null) {
      await publishing.publish(id)
    }
  }
  return (
    <>
      <Button size="sm" {...shown} onClick={() => void publish()} />
      {publishing.dialog}
    </>
  )
}
