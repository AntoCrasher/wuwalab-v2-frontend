import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { sendJson } from '@/lib/api'
import type { SimRow, SimTimeline } from '@/lib/simTypes'
import { decodeRows, encodeRows } from './simFormat'
import { TEAM_SLOTS } from './simTeam'

const DEFAULT_FPS = 120
/** Spec A4: cm from the character to the enemy's surface (the engine adds the enemy's radius). */
const DEFAULT_GAP = 250
/** Rows written before rows carried their character were all this one (or the old `c` parameter's). */
const DEFAULT_CHARACTER = 1506
const SETTLE_MS = 200

export type RunState =
  | { state: 'idle' }
  | { state: 'running'; last: SimTimeline | null }
  | { state: 'error'; message: string }
  | { state: 'done'; timeline: SimTimeline }

/**
 * The team's three slots (`t`: ids by slot, empty for an open one). A link from before the team picker: the
 * characters its rows name, in their order.
 */
function teamOf(text: string | null, rows: SimRow[]): (number | null)[] {
  const slots: (number | null)[] =
    text === null
      ? [...new Set(rows.map((row) => row.character))]
      : text.split(',').map((id) => (id === '' ? null : Number(id)))
  return Array.from({ length: TEAM_SLOTS }, (_, index) => slots[index] ?? null)
}

function lastOf(state: RunState): SimTimeline | null {
  return state.state === 'done' ? state.timeline : state.state === 'running' ? state.last : null
}

/**
 * The run, again a moment after the rows or settings last changed; the last timeline stays up meanwhile. A row with no
 * ability yet (its character changed to one without it) holds the run until one is picked.
 */
function useRun(rows: SimRow[], fps: number, enemyGap: number): RunState {
  const [result, setResult] = useState<RunState>({ state: 'idle' })
  useEffect(() => {
    if (rows.length === 0 || rows.some((row) => row.name === '')) {
      return
    }
    let live = true
    const timer = window.setTimeout(() => {
      setResult((current) => ({ state: 'running', last: lastOf(current) }))
      sendJson<SimTimeline>('POST', '/api/engine/run', { fps, enemyGap, rows })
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
  }, [fps, enemyGap, rows])
  return result
}

export function useSim() {
  const [params, setParams] = useSearchParams()
  const legacy = Number(params.get('c') ?? DEFAULT_CHARACTER)
  const fps = Number(params.get('fps') ?? DEFAULT_FPS)
  const enemyGap = Number(params.get('gap') ?? DEFAULT_GAP)
  const encoded = params.get('r') ?? ''
  const rows = useMemo(() => decodeRows(encoded, legacy), [encoded, legacy])
  const teamText = params.get('t')
  const team = useMemo(() => teamOf(teamText, rows), [teamText, rows])
  const result = useRun(rows, fps, enemyGap)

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
    fps,
    enemyGap,
    rows,
    team,
    result: rows.length === 0 ? ({ state: 'idle' } as const) : result,
    timeline: rows.length === 0 ? null : lastOf(result),
    setFps: (value: number) => update({ fps: String(value) }),
    setEnemyGap: (value: number) => update({ gap: String(value) }),
    setRows: (next: SimRow[]) => update({ r: encodeRows(next) }),
    /** The team's slots in order, the empty ones null. */
    setTeam: (slots: (number | null)[]) =>
      update({ t: slots.map((id) => (id === null ? '' : String(id))).join(',') }),
  }
}
