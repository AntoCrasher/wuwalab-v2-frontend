import type { RowAbility, RowName } from '@/lib/sim/rowNames'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { sendJson } from '@/lib/api'
import type { KitSettings } from '@/lib/sim/simBuild'
import type { SimRow } from '@/lib/sim/simTypes'
import { runSettled, type RunGate } from '../useRun'

/** The names a row can take after the rows before it (the engine's trial, /api/engine/options); null: not told. */
export type AskOptions = (index: number, character: number) => Promise<RowName[] | null>

export const RowOptionsContext = createContext<AskOptions | null>(null)

/** `timing`: the run's timing settings (`Timing`), sent as they are */
type Input = {
  rows: SimRow[]
  fps: number
  enemyGap: number
  timing: object
  kit: KitSettings
  /** the run under way: an ask waits for its answer, so the run is not queued behind it on the server */
  gate: RunGate
}

/**
 * Asks the server what a row can take, once per set of rows before it and settings (an answer is kept, a failure is
 * not). One function for the page's life, reading the rows and settings as they are when it is called: every row's
 * skill box holds it, and a new one on each edit drew them all again. A layout effect: the rows are the new ones
 * before the next row's box is focused and asks.
 */
export function useOptionsAsker(input: Input): AskOptions {
  const asked = useRef(new Map<string, Promise<RowName[] | null>>())
  const latest = useRef(input)
  useLayoutEffect(() => {
    latest.current = input
  })
  return useCallback((index, character) => {
    const { rows, fps, enemyGap, timing, kit, gate } = latest.current
    return askOnce(asked.current, { fps, enemyGap, ...timing, ...kit, rows: rows.slice(0, index) }, [
      index,
      character,
      gate,
    ])
  }, [])
}

type Asked = Map<string, Promise<RowName[] | null>>

/** `run`: the run's settings and the rows before the row asked about; `target`: its index, its character, the run's gate */
function askOnce(
  asked: Asked,
  run: Record<string, unknown> & { rows: SimRow[] },
  [index, character, gate]: [number, number, RunGate],
): Promise<RowName[] | null> {
  if (run.rows.some((row) => row.ability === null)) {
    return Promise.resolve(null)
  }
  const body = { ...run, row: index, rowCharacter: character }
  const key = JSON.stringify(body)
  const known = asked.get(key)
  if (known !== undefined) {
    return known
  }
  const answer = runSettled(gate)
    .then(() => sendJson<{ names: RowName[] }>('POST', '/api/engine/options', body))
    .then((reply) => reply.names)
    // a failed ask is not kept: the next opening asks again
    .catch(() => {
      asked.delete(key)
      return null
    })
  asked.set(key, answer)
  return answer
}

/**
 * The row's list: the character's names the engine can start there, the row's own name always kept (its error says
 * why it fails); `loading` while the answer is on its way (v1's "Calculating…"), all of them when the server cannot
 * tell.
 */
export function useRowNames(index: number, character: number, names: RowName[], value: RowAbility | null) {
  const ask = useContext(RowOptionsContext)
  // null: not asked yet, or the server cannot tell; 'asking': the answer is on its way
  const [possible, setPossible] = useState<RowName[] | null | 'asking'>(null)
  const live = useRef(true)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])
  const load = () => {
    if (ask === null) {
      return
    }
    setPossible('asking')
    void ask(index, character).then((found) => live.current && setPossible(found))
  }
  const known = possible === null || possible === 'asking' ? null : possible
  const shown =
    known === null ? names : names.filter((one) => one.id === value || known.some((can) => can.id === one.id))
  return { shown, load, loading: possible === 'asking' }
}
