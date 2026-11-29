import { echoesOnCharacterLanes } from '@/lib/sim/simEchoCasts'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useEditorParams, type SetEditorParams } from './editorParams'
import { sendJson } from '@/lib/api'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { decodeRows, encodeRows } from './simFormat'
import { TEAM_SLOTS } from './simTeam'
import { useRowHistory } from './table/useRowHistory'
import { useOptionsAsker } from './table/rowOptions'
import { decodeBuilds, encodeBuilds, kitOf, type CharacterBuild, type KitSettings } from '@/lib/sim/simBuild'

const DEFAULT_FPS = 120
/** Spec A4: cm from the character to the enemy's surface (the engine adds the enemy's radius). */
const DEFAULT_GAP = 250
/** Rows written before rows carried their character were all this one (or the old `c` parameter's). */
const DEFAULT_CHARACTER = 1506
const SETTLE_MS = 200

/**
 * The player's timing (60 fps frames): the allowance after an ability's earliest swap / cancel and the soonest one
 * lands (v1's timing settings), how many frames before a swap the next character's key goes down, and how long a
 * row waits for its skill's cooldown before it is an error.
 */
export type Timing = {
  cancel: { allowance: number; minimum: number }
  swap: { allowance: number; minimum: number; buffer: number; opening: number }
  cooldownWindow: number
  /** frames the player takes to press again after waiting on the character's state (landing, the attack before allowing it) */
  reaction: number
  /**
   * how the simulated player presses: frames a tap is down, frames early a press the game buffers goes down, and
   * frames before its hold time a held key goes down
   */
  inputs: { tap: number; buffer: number; hold: number }
  /** the connection's round trip in ms: what goes through the server (orders on the enemy, damage answers) waits for it */
  roundTrip: number
}
const DEFAULT_TIMING: Timing = {
  cancel: { allowance: 5, minimum: 15 },
  swap: { allowance: 5, minimum: 15, buffer: 5, opening: 10 },
  cooldownWindow: 120,
  reaction: 5,
  inputs: { tap: 5, buffer: 5, hold: 10 },
  roundTrip: 0,
}

export type RunState =
  | { state: 'idle' }
  | { state: 'running'; last: SimTimeline | null }
  | { state: 'error'; message: string }
  | { state: 'done'; timeline: SimTimeline; totalMs: number }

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
type RunInput = {
  fps: number
  enemyGap: number
  timing: Timing
  kit: KitSettings
  again: number
}

function useRun(rows: SimRow[], { fps, enemyGap, timing, kit, again }: RunInput): RunState {
  const [result, setResult] = useState<RunState>({ state: 'idle' })
  const asked = useRef(again)
  useEffect(() => {
    if (rows.length === 0 || rows.some((row) => row.name === '')) {
      return
    }
    // Recalculate (`again` counted up) runs at once and in full (`exact`: no stored snapshots, every row played from
    // frame 0); an edit waits for the next ones to settle and resumes from the row it changed
    const now = again !== asked.current
    asked.current = again
    let live = true
    const timer = window.setTimeout(
      () => {
        setResult((current) => ({ state: 'running', last: lastOf(current) }))
        const started = performance.now()
        sendJson<SimTimeline>('POST', '/api/engine/run', {
          fps,
          enemyGap,
          ...timing,
          ...kit,
          rows,
          exact: now,
        })
          .then(
            (timeline) =>
              live &&
              setResult({
                state: 'done',
                timeline: echoesOnCharacterLanes(timeline),
                totalMs: performance.now() - started,
              }),
          )
          .catch((error: unknown) => {
            if (live) {
              setResult({ state: 'error', message: error instanceof Error ? error.message : String(error) })
            }
          })
      },
      now ? 0 : SETTLE_MS,
    )
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [fps, enemyGap, timing, kit, rows, again])
  return result
}

const TIMING_KEYS = ['ca', 'cm', 'sa', 'sm', 'sb', 'ob', 'cw', 'rt', 'it', 'ib', 'ih', 'ping'] as const

/**
 * The timing settings from the link's `ca` / `cm` (cancel), `sa` / `sm` / `sb` / `ob` (swap), `cw` (cooldown
 * window) and `rt` (reaction time) text, the defaults where left out.
 */
function timingOf(text: string): Timing {
  const [ca, cm, sa, sm, sb, ob, cw, rt, it, ib, ih, ping] = text.split(',')
  const read = (value: string | undefined, fallback: number) =>
    value === undefined || value === '' ? fallback : Number(value)
  const { cancel, swap } = DEFAULT_TIMING
  return {
    cancel: { allowance: read(ca, cancel.allowance), minimum: read(cm, cancel.minimum) },
    swap: {
      allowance: read(sa, swap.allowance),
      minimum: read(sm, swap.minimum),
      buffer: read(sb, swap.buffer),
      opening: read(ob, swap.opening),
    },
    cooldownWindow: read(cw, DEFAULT_TIMING.cooldownWindow),
    reaction: read(rt, DEFAULT_TIMING.reaction),
    inputs: {
      tap: read(it, DEFAULT_TIMING.inputs.tap),
      buffer: read(ib, DEFAULT_TIMING.inputs.buffer),
      hold: read(ih, DEFAULT_TIMING.inputs.hold),
    },
    roundTrip: read(ping, DEFAULT_TIMING.roundTrip),
  }
}

function useTiming(params: URLSearchParams): Timing {
  const text = TIMING_KEYS.map((key) => params.get(key) ?? '').join(',')
  return useMemo(() => timingOf(text), [text])
}

/** Writes the changed state parameters (`EditorParamsProvider`: kept in the page, not the address). */
function paramUpdater(setParams: SetEditorParams) {
  return (changes: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) => next.set(key, value))
        return next
      },
      { replace: true },
    )
}

/**
 * Sets a team member's build (the Characters tab, the team card); the default one leaves the link. `nextRows`: the
 * rows the same step leaves (a new main echo renames its rows), one undo step with it.
 */
function buildSetter(
  builds: Map<number, CharacterBuild>,
  encoded: string,
  update: ReturnType<typeof paramUpdater>,
  record: () => void,
) {
  return (id: number, build: CharacterBuild, nextRows?: SimRow[]) => {
    const k = encodeBuilds(new Map([...builds, [id, build]]))
    if (nextRows === undefined || encodeRows(nextRows) === encoded) {
      update({ k })
      return
    }
    record()
    update({ k, r: encodeRows(nextRows) })
  }
}

/** The toolbar's Avg. crit (`AvgCritContext`): on unless the link says `avg=0`. */
function avgCritOf(params: URLSearchParams, update: ReturnType<typeof paramUpdater>) {
  const avgCrit = params.get('avg') !== '0'
  return { avgCrit, toggleAvgCrit: () => update({ avg: avgCrit ? '0' : '1' }) }
}

export function timingParams({
  cancel,
  swap,
  cooldownWindow,
  reaction,
  inputs,
  roundTrip,
}: Timing): Record<string, string> {
  return {
    ca: String(cancel.allowance),
    cm: String(cancel.minimum),
    sa: String(swap.allowance),
    sm: String(swap.minimum),
    sb: String(swap.buffer),
    ob: String(swap.opening),
    cw: String(cooldownWindow),
    rt: String(reaction),
    it: String(inputs.tap),
    ib: String(inputs.buffer),
    ih: String(inputs.hold),
    ping: String(roundTrip),
  }
}

/** The link's team (`t`), and its builds (`k`) when members join with one. */
function teamParams(
  slots: (number | null)[],
  builds: Map<number, CharacterBuild>,
  joined: Map<number, CharacterBuild>,
): Record<string, string> {
  const t = slots.map((id) => (id === null ? '' : String(id))).join(',')
  return joined.size === 0 ? { t } : { t, k: encodeBuilds(new Map([...builds, ...joined])) }
}

export function useSim() {
  const [params, setParams] = useEditorParams()
  const legacy = Number(params.get('c') ?? DEFAULT_CHARACTER)
  const fps = Number(params.get('fps') ?? DEFAULT_FPS)
  const enemyGap = Number(params.get('gap') ?? DEFAULT_GAP)
  const timing = useTiming(params)
  const encoded = params.get('r') ?? ''
  const rows = useMemo(() => decodeRows(encoded, legacy), [encoded, legacy])
  const teamText = params.get('t')
  const team = useMemo(() => teamOf(teamText, rows), [teamText, rows])
  const buildText = params.get('k') ?? ''
  const builds = useMemo(() => decodeBuilds(buildText), [buildText])
  const kit = useMemo(() => kitOf(builds, team), [builds, team])
  const [again, setAgain] = useState(0)
  const result = useRun(rows, { fps, enemyGap, timing, kit, again })
  const askOptions = useOptionsAsker({ rows, fps, enemyGap, timing, kit })

  const update = paramUpdater(setParams)
  const history = useRowHistory(encoded, (text) => update({ r: text }))

  return {
    fps,
    enemyGap,
    timing,
    askOptions,
    rows,
    team,
    result: rows.length === 0 ? ({ state: 'idle' } as const) : result,
    timeline: rows.length === 0 ? null : lastOf(result),
    ...avgCritOf(params, update),
    setFps: (value: number) => update({ fps: String(value) }),
    setEnemyGap: (value: number) => update({ gap: String(value) }),
    setTiming: (value: Timing) => update(timingParams(value)),
    /** `key`: edits with the same key close together are one undo step */
    setRows: (next: SimRow[], key?: string) => {
      const text = encodeRows(next)
      if (text !== encoded) {
        history.record(key)
        update({ r: text })
      }
    },
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    /** Runs the rotation again as it is, in full from frame 0 (the toolbar's Recalculate). */
    recalculate: () => setAgain((count) => count + 1),
    builds,
    setBuild: buildSetter(builds, encoded, update, history.record),
    /** The team's slots in order, the empty ones null; `joined`: the builds its new members start with. */
    setTeam: (slots: (number | null)[], joined: Map<number, CharacterBuild> = new Map()) =>
      update(teamParams(slots, builds, joined)),
  }
}
