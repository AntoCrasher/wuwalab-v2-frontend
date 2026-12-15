import { useState } from 'react'
import { sendVerdict } from '@/lib/verification'
import { confirmDialog, toastError, toastSuccess } from '@/ui'
import { judgedOf, type VerificationRow } from './verificationTypes'

/** v1's Verify all: every rotation shown, one request at a time. */
export function useVerifyAll(onDone: () => void) {
  const [progress, setProgress] = useState<{ at: number; total: number } | null>(null)

  const run = async (rows: VerificationRow[]) => {
    const confirmed = await confirmDialog({
      title: `Verify ${rows.length} rotation${rows.length === 1 ? '' : 's'}?`,
      message: 'Each one listed here is verified as it is published now.',
      confirmLabel: 'Verify all',
    })
    if (!confirmed) {
      return
    }
    const failed: string[] = []
    for (const [index, row] of rows.entries()) {
      setProgress({ at: index + 1, total: rows.length })
      try {
        await sendVerdict(row.id, 'verify', judgedOf(row).seen)
      } catch (error) {
        failed.push(`#${row.id}: ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    setProgress(null)
    onDone()
    if (failed.length > 0) {
      toastError(`${failed.length} could not be verified`, new Error(failed.join('\n')))
    }
    if (failed.length < rows.length) {
      toastSuccess(`${rows.length - failed.length} verified`)
    }
  }
  return { progress, run }
}
