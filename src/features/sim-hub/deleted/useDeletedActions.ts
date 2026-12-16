import { useState } from 'react'
import { confirmDialog, toastError, toastSuccess } from '@/ui'
import { deletePermanently, restoreRotation, type DeletedRotation } from './deletedRotations'

/** Restoring and deleting for good; a row that is done leaves the list. */
export function useDeletedActions(initial: DeletedRotation[]) {
  const [rows, setRows] = useState(initial)
  const [busyId, setBusyId] = useState<number | null>(null)

  const run = async (id: number, act: () => Promise<unknown>, done: string, failure: string) => {
    setBusyId(id)
    try {
      await act()
      setRows((current) => current.filter((row) => row.id !== id))
      toastSuccess(done)
    } catch (failed) {
      toastError(failure, failed)
    } finally {
      setBusyId(null)
    }
  }

  const restore = (id: number) => run(id, () => restoreRotation(id), 'Restored', 'Restore failed')

  const remove = async (id: number) => {
    const confirmed = await confirmDialog({
      title: 'Delete permanently?',
      message: 'The rotation and its results are removed for good. There is no undo.',
      confirmLabel: 'Delete permanently',
      danger: true,
    })
    if (confirmed) {
      await run(id, () => deletePermanently(id), 'Deleted permanently', 'Delete failed')
    }
  }

  return { rows, busyId, restore, remove }
}

export type DeletedActions = ReturnType<typeof useDeletedActions>
