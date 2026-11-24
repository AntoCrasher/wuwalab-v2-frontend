import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { sendJson } from '@/lib/api'
import type { SimRow, SimTimeline } from '@/lib/simTypes'
import { decodeRows, encodeRows } from './simFormat'

const DEFAULT_FPS = 120
const DEFAULT_CHARACTER = '1502'
const SETTLE_MS = 200

export type RunState =
  | { state: 'idle' }
  | { state: 'running'; last: SimTimeline | null }
  | { state: 'error'; message: string }
  | { state: 'done'; timeline: SimTimeline }

function lastOf(state: RunState): SimTimeline | null {
  return state.state === 'done' ? state.timeline : state.state === 'running' ? state.last : null
}

export function useSim() {
  const [params, setParams] = useSearchParams()
  const [result, setResult] = useState<RunState>({ state: 'idle' })
  const character = params.get('c') ?? DEFAULT_CHARACTER
  const fps = Number(params.get('fps') ?? DEFAULT_FPS)
  const encoded = params.get('r') ?? ''
  const rows = useMemo(() => decodeRows(encoded), [encoded])

  useEffect(() => {
    if (rows.length === 0) {
      return
    }
    let live = true
    const timer = window.setTimeout(() => {
      setResult((current) => ({ state: 'running', last: lastOf(current) }))
      sendJson<SimTimeline>('POST', '/api/engine/run', { character: Number(character), fps, rows })
        .then((timeline) => live && setResult({ state: 'done', timeline }))
        .catch((error: unknown) => {
          if (live) {
            setResult({ state: 'error', message: error instanceof Error ? error.message : String(error) })
          }
        })
    }, SETTLE_MS)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [character, fps, rows])

  const update = (changes: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) => next.set(key, value))
        return next
      },
      { replace: true },
    )

  return {
    character,
    fps,
    rows,
    result: rows.length === 0 ? ({ state: 'idle' } as const) : result,
    timeline: rows.length === 0 ? null : lastOf(result),
    setCharacter: (id: string) => update({ c: id, r: '' }),
    setFps: (value: number) => update({ fps: String(value) }),
    setRows: (next: SimRow[]) => update({ r: encodeRows(next) }),
  }
}
