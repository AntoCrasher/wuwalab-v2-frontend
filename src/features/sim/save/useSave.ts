import type { RefObject } from 'react'
import type { useNavigate } from 'react-router-dom'
import { sendJson } from '@/lib/api'
import { confirmDialog, toastError, toastSuccess } from '@/ui'
import type { LoadedRotation, SavedSim } from './savedRotation'
import { messageOf, storedOf, type Busy, type Stored } from './storedRotation'
import { infoBody, type RotationInfo } from './rotationInfo'

type SaveInput = {
  id: number | null
  /** as it goes up, and as it stands in the editor */
  info: RotationInfo
  typed: RotationInfo
  current: SavedSim
  key: string
  /** the key the page's last run is kept under on the server, or null with no run */
  evaluation: string | null
  requestedRef: RefObject<number | null>
  setStored: (stored: Stored) => void
  onBusy: (busy: Busy, error?: string) => void
  navigate: ReturnType<typeof useNavigate>
}

/** Saves over the rotation, or creates it and moves the editor to its address. */
export function useSave({
  id,
  info,
  typed,
  current,
  key,
  evaluation,
  requestedRef,
  setStored,
  onBusy,
  navigate,
}: SaveInput): () => Promise<number | null> {
  return async () => {
    onBusy('saving')
    const body = {
      ...infoBody(info),
      sim: current,
      // the page's run of this state: the save reuses it when it matches (the backend checks) and runs otherwise
      evaluation,
    }
    try {
      const saved = await (id === null
        ? sendJson<LoadedRotation>('POST', '/api/rotations', body)
        : sendJson<LoadedRotation>('PUT', `/api/rotations/${id}`, body))
      setStored({ ...storedOf(saved), info: typed, key })
      requestedRef.current = saved.id
      onBusy(null)
      toastSuccess(id === null ? 'Rotation saved' : 'Changes saved')
      if (id === null) {
        // the open tabs (in the address) ride along
        void navigate(`/sim/${saved.id}${window.location.search}`, { replace: true })
      }
      return saved.id
    } catch (failed) {
      onBusy(null, messageOf(failed))
      toastError('Save failed', failed)
      return null
    }
  }
}

type SaveInfoInput = Pick<SaveInput, 'info' | 'typed' | 'onBusy' | 'setStored'> & { stored: Stored | null }

/** v1's `_saveMetaNow`: the info alone, nothing recalculated and a published rotation not marked as edited. */
export function useSaveInfo({
  stored,
  info,
  typed,
  setStored,
  onBusy,
}: SaveInfoInput): () => Promise<number | null> {
  return async () => {
    if (stored === null) {
      return null
    }
    onBusy('saving')
    try {
      const saved = await sendJson<LoadedRotation>('PATCH', `/api/rotations/${stored.id}`, infoBody(info))
      setStored({ ...stored, info: typed, verification: saved.verification })
      onBusy(null)
      toastSuccess('Details saved')
      return stored.id
    } catch (failed) {
      onBusy(null, messageOf(failed))
      toastError('Save failed', failed)
      return null
    }
  }
}

/** v1's `_confirmVideoChange`: another video takes a verification away, so a save that changes it asks first. */
export async function videoChangeAllowed(stored: Stored | null, info: RotationInfo): Promise<boolean> {
  const same = stored === null || stored.info.videoUrl.trim() === info.videoUrl.trim()
  if (same || stored.verification.state !== 'verified') {
    return true
  }
  return confirmDialog({
    title: 'Change the video?',
    message:
      info.videoUrl.trim() === ''
        ? 'The rotation is no longer verified without its video.'
        : 'The rotation is no longer verified and goes back to the moderators for another check.',
    confirmLabel: 'Save anyway',
    danger: true,
  })
}
