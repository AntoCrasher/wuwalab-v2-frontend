import { useLayoutEffect } from 'react'
import { joinCover, type CoverKind } from './cover'

/** how long a load may take before the mark comes up for it: most answer sooner, and a flash reads worse than a wait */
const QUIET_MS = 150

/**
 * Waits on the loading cover while `waiting` (`cover.ts`), the mark after a quiet moment. A layout effect: a first
 * load's cover is up before its page is ever painted.
 */
export function useCover(waiting: boolean, kind: CoverKind): void {
  useLayoutEffect(() => {
    if (!waiting) return
    const wait = joinCover(kind)
    const timer = setTimeout(wait.mark, QUIET_MS)
    return () => {
      clearTimeout(timer)
      wait.leave()
    }
  }, [waiting, kind])
}
