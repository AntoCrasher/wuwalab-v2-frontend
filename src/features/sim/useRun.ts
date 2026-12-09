import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { streamJson } from '@/lib/api'
import { passRate, positionStore, runLine, type PositionStore, type RunMark } from '@/lib/sim/runProgress'
import type { KitSettings } from '@/lib/sim/simBuild'
import { echoesOnCharacterLanes } from '@/lib/sim/simEchoCasts'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import type { RunState } from './runState'
import { runKeyOf, statsKeyOf, type Shown } from './runKeys'
import { useEvaluate } from './useEvaluate'

const SETTLE_MS = 200

export type { RunState } from './runState'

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

type Send = {
  body: object
  position: PositionStore
  /** aborted when the run is left behind: its answer is dropped, and the API stops it so nothing queues behind it */
  signal: AbortSignal
  setResult: (state: RunState) => void
  /** called once the answer is drawn, or its error shown (not for a run left behind) */
  onSettled: (drawn: boolean) => void
}

/** The run's streamed answer: each progress line into `position` while the run is the page's, then its timeline. */
async function streamed({ body, position, signal }: Send, startedAt: number): Promise<SimTimeline> {
  let timeline: SimTimeline | null = null
  let progress = position.get()?.progress ?? null
  let first: RunMark | null = null
  let last: RunMark | null = null
  const onLine = (raw: unknown) => {
    const line = runLine<SimTimeline>(raw)
    if ('error' in line) {
      throw new Error(line.error)
    }
    if ('result' in line) {
      timeline = line.result
      return
    }
    if (signal.aborted) {
      return
    }
    if ('progress' in line) {
      progress = line.progress
      last = { at: performance.now(), frames: progress.frames }
      first ??= last
    }
    position.set({ progress, phase: 'phase' in line ? line.phase : null, startedAt, first, last })
  }
  await streamJson('/api/engine/run', body, onLine, signal)
  if (timeline === null) {
    throw new Error('The run ended with no result')
  }
  return timeline
}

/** One run: its answer drawn (echo bodies folded into their characters' lanes), or its error. */
function send(sent: Send): Promise<void> {
  const { signal, setResult, onSettled, position } = sent
  const started = performance.now()
  position.set({ progress: null, phase: null, startedAt: started, first: null, last: null })
  return streamed(sent, started)
    .then((timeline) => {
      if (!signal.aborted) {
        const rate = passRate(position.get())
        position.set(null)
        onSettled(true)
        setResult({
          state: 'done',
          timeline: echoesOnCharacterLanes(timeline),
          totalMs: performance.now() - started,
          rate,
        })
      }
    })
    .catch((error: unknown) => {
      if (!signal.aborted) {
        position.set(null)
        onSettled(false)
        setResult({ state: 'error', message: error instanceof Error ? error.message : String(error) })
      }
    })
}

/**
 * The run, again after the rows or settings changed; the last timeline stays up meanwhile. A row with no ability yet
 * (its character changed to one without it) holds the run until one is picked. A typed value waits a moment for the
 * next keystrokes to settle; Recalculate and a change `hurry` announced (a pick) run at once. A layout effect: the
 * gate is closed before the next row's skill box is focused and asks for its list. A change of echo stats alone runs
 * nothing: it is evaluated on the kept run (`useEvaluate`).
 */
export function useRun(rows: SimRow[], { fps, enemyGap, timing, kit, again }: RunInput) {
  const [result, setResult] = useState<RunState>({ state: 'idle' })
  const [rerun, setRerun] = useState(0)
  const asked = useRef(again)
  const gate = useRef<Promise<void> | null>(null)
  const [position] = useState(positionStore)
  const hurried = useRef(false)
  // what the last run was asked with, and whether it is still to answer (a run cut short by a stat edit goes again)
  const ran = useRef<{ input: string; pending: boolean } | null>(null)
  const shown = useRef<Shown | null>(null)
  useLayoutEffect(() => {
    if (rows.length === 0 || rows.some((row) => row.ability === null)) {
      return
    }
    const input = JSON.stringify([fps, enemyGap, timing, runKeyOf(kit), rows, again, rerun])
    if (ran.current?.input === input && !ran.current.pending) {
      return
    }
    ran.current = { input, pending: true }
    // Recalculate (`again` counted up) runs in full (`exact`: no stored snapshots, every row played from frame 0);
    // an edit resumes from the row it changed
    const exact = again !== asked.current
    asked.current = again
    const wait = exact || hurried.current ? 0 : SETTLE_MS
    hurried.current = false
    const release = hold(gate)
    const leaving = new AbortController()
    const settled = (drawn: boolean) => {
      ran.current = { input, pending: false }
      shown.current = drawn ? { run: runKeyOf(kit), stats: statsKeyOf(kit) } : null
    }
    const body = { fps, enemyGap, ...timing, ...kit, rows, exact }
    const timer = window.setTimeout(() => {
      setResult((current) => ({ state: 'running', last: lastOf(current) }))
      void send({ body, position, signal: leaving.signal, setResult, onSettled: settled }).finally(release)
    }, wait)
    return () => {
      leaving.abort()
      window.clearTimeout(timer)
      release()
    }
  }, [fps, enemyGap, timing, kit, rows, again, rerun, position])
  const rerunNow = useCallback(() => setRerun((count) => count + 1), [])
  useEvaluate({ result, setResult, kit, shown, rerun: rerunNow })
  return {
    result,
    gate,
    position,
    /** `whole`: the change about to be made is a whole one (a pick, a removed row), its run does not wait to settle */
    hurry: (whole: boolean) => {
      hurried.current = whole
    },
  }
}
