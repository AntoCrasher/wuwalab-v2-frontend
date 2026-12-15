import { useMemo } from 'react'
import { runWindow, playedLoop, type RunWindow } from '@/lib/sim/simLoop'
import type { useSim } from './useSim'

/** The loop's frames in the run on screen; null: no run, or no loop. */
export function useLoopWindow({
  timeline,
  rows,
  loop,
}: Pick<ReturnType<typeof useSim>, 'timeline' | 'rows' | 'loop'>): RunWindow | null {
  return useMemo(
    () => (timeline === null ? null : runWindow(timeline, playedLoop(rows, loop))),
    [timeline, rows, loop],
  )
}
