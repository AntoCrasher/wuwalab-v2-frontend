import type { SavedRotation } from './useSavedRotation'

type Shown = { label: string; tooltip: string; isDisabled: boolean }

/** The label by what there is to publish: Publish (never published), Update (changes since), Published (none). */
function labelOf({ state, contentsDirty }: SavedRotation, busy: boolean): string {
  if (busy) {
    return 'Publishing…'
  }
  if (state === null || state === 'draft') {
    return 'Publish'
  }
  return state === 'edited' || contentsDirty ? 'Update' : 'Published'
}

/** The publish button: always pressable on a published rotation, which recalculates and publishes it again. */
export function publishButton(rotation: SavedRotation, busy: boolean): Shown {
  const { state, dirty, contentsDirty, access } = rotation
  const label = labelOf(rotation, busy)
  const why = whyOff(rotation)
  if (why !== null) {
    return { label, tooltip: why, isDisabled: true }
  }
  const current = state === 'published' && !contentsDirty
  const tooltip = dirty
    ? 'Save the changes, recalculate and publish'
    : current
      ? 'Nothing changed since it was published. Press to recalculate and publish it again'
      : 'Recalculate the rotation and publish it as it is now'
  return { label, tooltip, isDisabled: busy || rotation.saving || access === null }
}

function whyOff({ id, access }: SavedRotation): string | null {
  if (id === null) {
    return 'Save the rotation first'
  }
  return access !== null && !access.publish ? 'Only its owner and moderators publish it' : null
}
