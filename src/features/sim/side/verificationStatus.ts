import type { SavedRotation } from '../save/useSavedRotation'

const day = (stamp: string | null) => (stamp === null ? '' : new Date(stamp).toLocaleDateString('en-US'))

/** Why verification cannot be asked for now (the backend's rules), or null when it can. */
export function whyNoRequest({ state, contentsDirty, info }: SavedRotation): string | null {
  if (state === 'draft') {
    return 'Publish the rotation first'
  }
  if (state === 'edited' || contentsDirty) {
    return 'It has changes since it was published: republish it first'
  }
  return info.videoUrl.trim() === '' ? 'Add a video link first' : null
}

/** One line under the state: what it means or since when. */
export function statusLine({ verification }: SavedRotation): string {
  const { state, requestedAt, verifiedAt, declinedAt, by, note } = verification
  const who = by === null ? '' : ` by ${by}`
  switch (state) {
    case 'requested':
      return `In the moderators' queue since ${day(requestedAt)}.`
    case 'verified':
      return `Checked ${day(verifiedAt)}${who}. A republish with changes or another video needs a new check.`
    case 'declined':
      return `Declined ${day(declinedAt)}${who}.${note === null ? '' : ` ${note}`}`
    case 'none':
      return 'A moderator checks the published rotation against its video.'
  }
}
