import type { RowAbility, RowName } from '@/lib/sim/rowNames'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { sendJson, streamJson } from '@/lib/api'
import type { KitSettings } from '@/lib/sim/simBuild'
import type { SimRow } from '@/lib/sim/simTypes'
import { runSettled, type RunGate } from '../useRun'

/**
 * An ask under way: the names confirmed so far, the sim names tried and refused, what the server is doing now, and
 * `first`: tells the running check which sim names to try next (what the user is typing).
 */
export type AskProgress = {
  found: RowName[]
  refused: string[]
  note: string
  first: (names: string[]) => void
}

/**
 * The names a row can take after the rows before it (the engine's trial, /api/engine/options); null: not told.
 * `watch` hears the ask's progress while it is under way.
 */
export type AskOptions = (
  index: number,
  character: number,
  watch?: (progress: AskProgress) => void,
) => Promise<RowName[] | null>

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
  /** counted up by Recalculate: the kept answers go */
  again: number
}

/**
 * Asks the server what a row can take, once per set of rows before it and settings (an answer is kept until
 * Recalculate, a failure is not). One function for the page's life, reading the rows and settings as they are when it is called: every row's
 * skill box holds it, and a new one on each edit drew them all again. A layout effect: the rows are the new ones
 * before the next row's box is focused and asks.
 */
export function useOptionsAsker(input: Input): AskOptions {
  const asked = useRef<Asked>(new Map())
  const latest = useRef(input)
  useLayoutEffect(() => {
    if (latest.current.again !== input.again) {
      asked.current = new Map()
    }
    latest.current = input
  })
  return useCallback((index, character, watch) => {
    const { rows, fps, enemyGap, timing, kit, gate } = latest.current
    // a row with no skill yet is not played: the rows before are the ones that have one
    const before = rows.slice(0, index).filter((row) => row.ability !== null)
    const ask = askOnce(asked.current, { fps, enemyGap, ...timing, ...kit, rows: before }, [
      before.length,
      character,
      gate,
    ])
    if (watch !== undefined && 'watchers' in ask) {
      ask.watchers.add(watch)
      watch(ask.progress)
    }
    return ask.answer
  }, [])
}

type Ask = {
  answer: Promise<RowName[] | null>
  progress: AskProgress
  watchers: Set<(progress: AskProgress) => void>
}
type Asked = Map<string, Ask>

type Line =
  | { step: 'plan' }
  | { step: 'before'; row: number; rows: number }
  | { step: 'name'; index: number; count: number; name: string }
  | { step: 'found'; entry: RowName }
  | { step: 'refused'; name: string }
  | { result: { names: RowName[] } }
  | { error: string }

/** What a progress line says, as the box shows it. */
function noteOf(line: Line, note: string): string {
  if (!('step' in line)) {
    return note
  }
  if (line.step === 'before') {
    return `Rows before: ${line.row} of ${line.rows}`
  }
  return line.step === 'name' ? `Trying ${line.name} (${line.index + 1} of ${line.count})` : note
}

/** The ask itself: waits for the run, then reads the server's lines; every line is told to the watchers. */
async function stream(ask: Ask, gate: RunGate, body: unknown): Promise<RowName[]> {
  const tell = (change: Partial<AskProgress>) => {
    ask.progress = { ...ask.progress, ...change }
    ask.watchers.forEach((watch) => watch(ask.progress))
  }
  tell({ note: 'Waiting for the run' })
  await runSettled(gate)
  tell({ note: 'Reading the rows before' })
  let names: RowName[] | null = null
  await streamJson('/api/engine/options', body, (raw) => {
    const line = raw as Line
    if ('error' in line) {
      throw new Error(line.error)
    }
    if ('result' in line) {
      names = line.result.names
      return
    }
    const { found, refused, note } = ask.progress
    tell({
      found: line.step === 'found' ? [...found, line.entry] : found,
      refused: line.step === 'refused' ? [...refused, line.name] : refused,
      note: noteOf(line, note),
    })
  })
  if (names === null) {
    throw new Error('no answer')
  }
  return names
}

/** `run`: the run's settings and the rows before the row asked about; `target`: its index, its character, the run's gate */
function askOnce(
  asked: Asked,
  run: Record<string, unknown> & { rows: SimRow[] },
  [index, character, gate]: [number, number, RunGate],
): Ask | { answer: Promise<null> } {
  const token = crypto.randomUUID()
  const key = JSON.stringify({ ...run, row: index, rowCharacter: character })
  const body = { ...run, row: index, rowCharacter: character, token }
  const known = asked.get(key)
  if (known !== undefined) {
    return known
  }
  // the names to try next go to the check as it runs; a lost hint only costs the wait
  const first = (names: string[]) =>
    void sendJson('POST', '/api/engine/options/first', { token, names }).catch(() => undefined)
  const ask: Ask = {
    answer: Promise.resolve(null),
    progress: { found: [], refused: [], note: '', first },
    watchers: new Set(),
  }
  // a failed ask is not kept: the next opening asks again
  ask.answer = stream(ask, gate, body).catch(() => {
    asked.delete(key)
    return null
  })
  void ask.answer.then(() => ask.watchers.clear())
  asked.set(key, ask)
  return ask
}

/**
 * The row's list: the character's names the engine can start there, the row's own name kept unless offered (its error says
 * why it fails). While the answer is on its way, `loading` says what the server is doing (the box shows no entries
 * until it is in); all of them when the server cannot tell.
 */
export function useRowNames(
  indexOf: () => number,
  character: number,
  names: RowName[],
  value: RowAbility | null,
) {
  const ask = useContext(RowOptionsContext)
  // null: not asked yet, or the server cannot tell; an `AskProgress`: the answer is on its way
  const [possible, setPossible] = useState<RowName[] | null | AskProgress>(null)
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
    let settled = false
    const watch = (progress: AskProgress) => live.current && !settled && setPossible(progress)
    void ask(indexOf(), character, watch).then((found) => {
      settled = true
      if (live.current) {
        setPossible(found)
      }
    })
  }
  const asking = possible !== null && !Array.isArray(possible)
  const known = possible === null ? null : Array.isArray(possible) ? possible : possible.found
  const shown =
    known === null
      ? names
      : names.filter(
          (one) =>
            known.some((can) => can.id === one.id) ||
            // the row's own: left out when the list offers its sim name (the version the state plays there)
            (one.id === value && !known.some((can) => can.name === one.name)),
        )
  return {
    shown,
    load,
    loading: asking ? possible.note || 'Calculating…' : null,
    progress: asking ? possible : null,
  }
}
