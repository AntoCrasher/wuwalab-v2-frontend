import { useMemo, useState, type ReactNode } from 'react'
import { RowSelectionContext } from './rowSelection'
import type { Span } from './table/loopItems'

/** Holds the table's selected rows for everything that reads them. */
export function RowSelectionProvider({ children }: { children: ReactNode }) {
  const [range, setRange] = useState<Span | null>(null)
  const value = useMemo(() => ({ range, setRange }), [range])
  return <RowSelectionContext.Provider value={value}>{children}</RowSelectionContext.Provider>
}
