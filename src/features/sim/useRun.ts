import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { sendJson } from '@/lib/api'
import type { KitSettings } from '@/lib/sim/simBuild'
import { echoesOnCharacterLanes } from '@/lib/sim/simEchoCasts'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'

const SETTLE_MS = 200

export type RunState =
  | { state: 'idle' }
  | { state: 'running'; last: SimTimeline | null }
  | { state: 'error'; message: string }
  | { state: 'done'; timeline: SimTimeline; totalMs: number }

/**
 * Held while a run is waiting to go out or for its answer, null otherwise. The API answers one request at a time: what
 * can wait for the run (a row's skill list) waits here, so the run is never queued behind it.
 */
export type RunGate = RefObject<Promise<void> | null>

/** Resolves once no run is under way. */
export async function runSettled(gate: RunGate): Promise<void> {
  while (gate.current !== null) {
    await gate.current
  }
}

export function lastOf(state: RunState): SimTimeline | null {
  return state.state === 'done' ? state.timeline : state.state === 'running' ? state.last : null
}

/** `timing`: the run's timing settings (`Timing`), sent as they are */
type RunInput = {
  fps: number
  enemyGap: number
  timing: object
  kit: KitSettings
  again: number
}

/** Closes the gate for one run; the returned call opens it again (once the run answered or was dropped). */
function hold(gate: RunGate): () => void {
  let open = () => {}
  const waiting = new Promise<void>((resolve) => {
    open = resolve
  })
  gate.current = waiting
  return () => {
    if (gate.current === waiting) {
      gate.current = null
    }
    open()
  }
}

/**
 * The run, again after the rows or settings changed; the last timeline stays up meanwhile. A row with no ability yet
 * (its character changed to one without it) holds the run until one is picked. A typed value waits a moment for the
 * next keystrokes to settle; Recalculate and a change `hurry` announced (a pick) run at once. A layout effect: the
 * gate is closed before the next row's skill box is focused and asks for its list.
 */
export function useRun(rows: SimRow[], { fps, enemyGap, timing, kit, again }: RunInput) {
  const [result, setResult] = useState<RunState>({ state: 'idle' })
  const asked = useRef(again)
  const gate = useRef<Promise<void> | null>(null)
  const hurried = useRef(false)
  useLayoutEffect(() => {
    if (rows.length === 0 || rows.some((row) => row.name === '')) {
      return
    }
    // Recalculate (`again` counted up) runs in full (`exact`: no stored snapshots, every row played from frame 0);
    // an edit resumes from the row it changed
    const exact = again !== asked.current
    asked.current = again
    const wait = exact || hurried.current ? 0 : SETTLE_MS
    hurried.current = false
    const release = hold(gate)
    let live = true
    const timer = window.setTimeout(() => {
      setResult((current) => ({ state: 'running', last: lastOf(current) }))
      const started = performance.now()
      sendJson<SimTimeline>('POST', '/api/engine/run', { fps, enemyGap, ...timing, ...kit, rows, exact })
        .then((timeline) => {
          if (live) {
            const shown = echoesOnCharacterLanes(timeline)
            setResult({ state: 'done', timeline: shown, totalMs: performance.now() - started })
          }
        })
        .catch((error: unknown) => {
          if (live) {
            setResult({ state: 'error', message: error instanceof Error ? error.message : String(error) })
          }
        })
        .finally(release)
    }, wait)
    return () => {
      live = false
      window.clearTimeout(timer)
      release()
    }
  }, [fps, enemyGap, timing, kit, rows, again])
  return {
    result,
    gate,
    /** `whole`: the change about to be made is a whole one (a pick, a removed row), its run does not wait to settle */
    hurry: (whole: boolean) => {
      hurried.current = whole
    },
  }
}
