import type { Dispatch, SetStateAction } from 'react'
import { confirmDialog, toastError, toastSuccess } from '@/ui'
import { copyRotation, deleteRotation } from './simHubApi'

type Input = {
  refetch: () => Promise<void>

  setBusyId: Dispatch<SetStateAction<number | null>>
  setLeadId: (next: number | 'all') => void
}

/** v1's useHubCopies and useHubRowActions: a row's copy and delete, the list fetched again after each. */
export function useHubRowActions({ refetch, setBusyId, setLeadId }: Input) {
  const duplicate = async (id: number) => {
    setBusyId(id)
    try {
      const copy = await copyRotation(id)
      await refetch()
      setLeadId(copy.characters.find((member) => member !== null) ?? 'all')
      toastSuccess('Copied')
    } catch (failed) {
      toastError('Copy failed', failed)
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (id: number) => {
    const confirmed = await confirmDialog({
      title: 'Delete this rotation?',
      message:
        'It is deleted for good, with its published copy: there is no deleted list to restore it from yet.',
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!confirmed) {
      return
    }
    setBusyId(id)
    try {
      await deleteRotation(id)
      await refetch()
      toastSuccess('Deleted')
    } catch (failed) {
      toastError('Delete failed', failed)
    } finally {
      setBusyId(null)
    }
  }

  return { duplicate, remove }
}

export type HubRowHandlers = ReturnType<typeof useHubRowActions>
