import { useState } from 'react'
import { toastError, toastInfo, toastSuccess } from '@/ui'
import { saveTiming, type TimingChange } from '../lookupApi'
import type { LookupRow } from '../lookupTypes'

/** Saves a rotation's timing; `saving`: the cell (or the dialog) it was changed in, by rotation (one at a time each). */
export function useTimingSave(onRow: (row: LookupRow) => void) {
  const [saving, setSaving] = useState<ReadonlyMap<number, string>>(new Map())

  const save = async (id: number, from: string, change: TimingChange): Promise<boolean> => {
    setSaving((now) => new Map(now).set(id, from))
    try {
      const { rowError, ...row } = await saveTiming(id, change)
      onRow(row)
      if (rowError === undefined) {
        toastSuccess(`#${id} saved and recalculated`)
      } else {
        toastInfo(`#${id} saved, but row ${rowError.row} fails: ${rowError.message}`)
      }
      return true
    } catch (error) {
      toastError(`#${id} not saved`, error)
      return false
    } finally {
      setSaving((now) => new Map([...now].filter(([one]) => one !== id)))
    }
  }
  return { saving, save }
}

export type TimingSave = ReturnType<typeof useTimingSave>
