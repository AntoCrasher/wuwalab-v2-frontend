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
        'It moves to your deleted rotations, where you can restore it for 30 days. ' +
        'Until then it is gone everywhere else, its published page too.',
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
      toastSuccess('Moved to your deleted rotations')
    } catch (failed) {
      toastError('Delete failed', failed)
    } finally {
      setBusyId(null)
    }
  }

  return { duplicate, remove }
}

export type HubRowHandlers = ReturnType<typeof useHubRowActions>
