import { useState, type Dispatch, type SetStateAction } from 'react'
import { toastError } from '@/ui'
import { renameRotation } from './simHubApi'
import type { HubRotation } from './simHubFormat'

/** v1's useHubRename: the inline rename of one row at a time, its type and extra info. */
export function useHubRename(
  setBusyId: Dispatch<SetStateAction<number | null>>,
  setRotations: Dispatch<SetStateAction<HubRotation[]>>,
) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draftType, setDraftType] = useState('')
  const [draftTag, setDraftTag] = useState('')

  const openRename = (rotation: HubRotation) => {
    setEditingId(rotation.id)
    setDraftType(rotation.type ?? '')
    setDraftTag(rotation.extraInfo ?? '')
  }

  const saveRename = async (id: number) => {
    const type = draftType.trim()
    const tag = draftTag.trim()
    setBusyId(id)
    try {
      const updated = await renameRotation(id, {
        type: type === '' ? null : type,
        extraInfo: tag === '' ? null : tag,
      })
      setRotations((current) =>
        current.map((row) =>
          row.id === id
            ? { ...row, type: updated.type, extraInfo: updated.extraInfo, updatedAt: updated.updatedAt }
            : row,
        ),
      )
      setEditingId(null)
    } catch (failed) {
      toastError('Rename failed', failed)
    } finally {
      setBusyId(null)
    }
  }

  return {
    editingId,
    setEditingId,
    draftType,
    setDraftType,
    draftTag,
    setDraftTag,
    openRename,
    saveRename,
  }
}

export type HubRename = ReturnType<typeof useHubRename>
