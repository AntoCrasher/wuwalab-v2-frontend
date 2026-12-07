import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react'
import type { PositionStore } from '@/lib/sim/runProgress'
import { useUrlFlag } from '@/ui'
import { LOCK_PROGRESS_FLAG } from './viewFlags'

const MARK = 'data-calculating'

/** how fast the view closes on the row: the time, in ms, it takes to cover about two thirds of the way */
const EASE_MS = 90

/** While `on`, eases the page toward the marked row's middle every frame: one motion that only changes its goal. */
function useFollow(marked: RefObject<Element | null>, on: boolean) {
  useEffect(() => {
    if (!on) {
      return
    }
    let last = performance.now()
    let frame = requestAnimationFrame(function step(now: number) {
      const box = marked.current?.getBoundingClientRect()
      if (box !== undefined) {
        const off = box.top + box.height / 2 - window.innerHeight / 2
        window.scrollBy(0, off * (1 - Math.exp(-(now - last) / EASE_MS)))
      }
      last = now
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [marked, on])
}

/** Marks the table row the run stands on (`data-calculating`: the pass kind) outside React; locked on, the view follows it. */
export function RunCursor({ position }: { position: PositionStore }) {
  const at = useSyncExternalStore(position.subscribe, position.get)
  const row = at?.phase === null ? (at.progress?.row ?? null) : null
  const kind = at?.progress?.kind ?? null
  const [lock] = useUrlFlag(LOCK_PROGRESS_FLAG)
  const marked = useRef<Element | null>(null)
  useFollow(marked, lock && row !== null)
  useEffect(() => {
    const element = row === null ? null : document.querySelector(`.rot-table-wrap [data-row="${row}"]`)
    if (element === null || kind === null) {
      return
    }
    element.setAttribute(MARK, kind)
    marked.current = element
    return () => {
      element.removeAttribute(MARK)
      marked.current = null
    }
  }, [row, kind])
  return null
}
