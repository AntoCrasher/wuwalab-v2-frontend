import { useCallback, useState } from 'react'
import { toastError } from '@/ui'
import { fetchLookup } from './lookupApi'
import type { LookupRow } from './lookupTypes'

/** The page's rotations, loaded once for every tab; `version` goes up with each change to them. */
export function useLookupList(initial: LookupRow[]) {
  const [list, setList] = useState({ rows: initial, version: 0 })
  const reload = useCallback(() => {
    fetchLookup()
      .then((rows) => setList((now) => ({ rows, version: now.version + 1 })))
      .catch((error: unknown) => toastError('The rotations could not be loaded again', error))
  }, [])
  const onRow = useCallback(
    (row: LookupRow) =>
      setList((now) => ({
        rows: now.rows.map((one) => (one.id === row.id ? row : one)),
        version: now.version + 1,
      })),
    [],
  )
  return { ...list, reload, onRow }
}
