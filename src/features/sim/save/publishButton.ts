import type { SavedRotation } from './useSavedRotation'

type Shown = { label: string; tooltip: string; isDisabled: boolean }

/** v1's publish label and why it is off: a published rotation with no edits has nothing to publish. */
export function publishButton(rotation: SavedRotation, busy: boolean): Shown {
  const { state, dirty, contentsDirty, access } = rotation
  const label = busy ? 'Publishing…' : state === null || state === 'draft' ? 'Publish' : 'Republish'
  const why = whyOff(rotation)
  if (why !== null) {
    return {
      label: state === 'published' && !contentsDirty ? 'Published' : label,
      tooltip: why,
      isDisabled: true,
    }
  }
  const tooltip = dirty
    ? 'Save the changes, recalculate and publish'
    : 'Recalculate the rotation and publish it as it is now'
  return { label, tooltip, isDisabled: busy || rotation.saving || access === null }
}

function whyOff({ id, state, contentsDirty, access }: SavedRotation): string | null {
  if (id === null) {
    return 'Save the rotation first'
  }
  if (access !== null && !access.publish) {
    return 'Only its owner and moderators publish it'
  }
  return state === 'published' && !contentsDirty ? 'No changes since it was published' : null
}
