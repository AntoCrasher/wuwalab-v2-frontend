import { useState } from 'react'

/** The rotation whose dialog is open, read from the current rows so a change shows in it. */
export function useOpenRow<Row extends { id: number }>(rows: Row[]) {
  const [id, setId] = useState<number | null>(null)
  return { row: rows.find((one) => one.id === id), open: setId, close: () => setId(null) }
}
