import { useMemo } from 'react'
import { hitsIn, windowResult, type RunWindow } from '@/lib/sim/simLoop'
import type { SimTimeline } from '@/lib/sim/simTypes'

/** A window's figures, the hits they count and the window itself: the loop's, the selected rows'; null: none. */
export function usePart(timeline: SimTimeline | null, window: RunWindow | null) {
  return useMemo(() => {
    const result = timeline === null || window === null ? null : windowResult(timeline, window)
    return timeline === null || window === null || result === null
      ? null
      : { result, hits: hitsIn(timeline, window), window }
  }, [timeline, window])
}

export type Part = ReturnType<typeof usePart>
