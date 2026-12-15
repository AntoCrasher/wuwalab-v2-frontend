import { createContext, useContext, useMemo } from 'react'
import { playedLoop, runWindow, type RunWindow } from '@/lib/sim/simLoop'
import type { Span } from './table/loopItems'
import type { useSim } from './useSim'

/** The table's selected rows, kept above it: the Selection breakdown and the timeline read them. */
export type RowSelection = { range: Span | null; setRange: (range: Span | null) => void }

export const RowSelectionContext = createContext<RowSelection>({ range: null, setRange: () => undefined })

/** The selected rows' frames in the run on screen; null: nothing selected that it played. */
export function useSelectedWindow({
  timeline,
  rows,
}: Pick<ReturnType<typeof useSim>, 'timeline' | 'rows'>): RunWindow | null {
  const { range } = useContext(RowSelectionContext)
  return useMemo(
    () =>
      timeline === null || range === null
        ? null
        : runWindow(timeline, playedLoop(rows, { start: range.start, end: range.end + 1 })),
    [timeline, rows, range],
  )
}
