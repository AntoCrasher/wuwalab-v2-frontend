import { useMemo, useState } from 'react'
import { useEditorParams, type SetEditorParams } from './editorParams'
import type { ImportInfo } from '@/lib/sim/runImport'
import type { SimRow } from '@/lib/sim/simTypes'
import { decodeRows, encodeRows } from './simFormat'
import { TEAM_SLOTS } from './simTeam'
import { lastOf, useRun } from './useRun'
import { useRowHistory } from './table/useRowHistory'
import { useOptionsAsker } from './table/rowOptions'
import { decodeBuilds, encodeBuilds, kitOf, type CharacterBuild } from '@/lib/sim/simBuild'

const DEFAULT_FPS = 120
/** Spec A4: cm from the character to the enemy's surface (the engine adds the enemy's radius). */
const DEFAULT_GAP = 250
/** Rows written before rows carried their character were all this one (or the old `c` parameter's). */
const DEFAULT_CHARACTER = 1506

/**
 * The player's timing (60 fps frames): the allowance after an ability's earliest swap / cancel and the soonest one
 * lands (v1's timing settings), and how long a
 * row waits for its skill's cooldown before it is an error.
 */
export type Timing = {
  cancel: { allowance: number; minimum: number }
  swap: { allowance: number; minimum: number }
  cooldownWindow: number
  /** frames the player takes to press again after waiting on the character's state (landing, the attack before allowing it) */
  reaction: number
  /** the connection's round trip in ms: what goes through the server (orders on the enemy, damage answers) waits for it */
  roundTrip: number
  /** v1's start settings: whether every character starts with a full Resonance Energy bar, a full Concerto bar */
  start: { energy: boolean; concerto: boolean }
  /** real frames the round runs on once its 2:00 of game time are up (v1's overtime, 0-120); a time stop spends them */
  overtime: number
  /** the rotation's start buffs (catalog keys like `matrix-role:1506`): on from frame 0 */
  startBuffs: string[]
}
const DEFAULT_TIMING: Timing = {
  cancel: { allowance: 5, minimum: 15 },
  swap: { allowance: 5, minimum: 15 },
  cooldownWindow: 120,
  reaction: 5,
  // a live run's measured round trip (2026-11-30: the server's echo 67-114 ms after the request, mean 79)
  roundTrip: 80,
  start: { energy: true, concerto: false },
  overtime: 0,
  startBuffs: [],
}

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

/** The team's slots, the same array while they hold the same characters: an edited row does not make a new team. */
function useTeam(text: string | null, rows: SimRow[]): (number | null)[] {
  const key = teamOf(text, rows).join(',')
  return useMemo(() => key.split(',').map((id) => (id === '' ? null : Number(id))), [key])
}

const TIMING_KEYS = ['ca', 'cm', 'sa', 'sm', 'cw', 'rt', 'ping', 'se', 'sc', 'ot', 'bf'] as const

/**
 * The timing settings from the link's `ca` / `cm` (cancel), `sa` / `sm` (swap), `cw` (cooldown
 * window) and `rt` (reaction time) text, the defaults where left out.
 */
function timingOf(text: string): Timing {
  const [ca, cm, sa, sm, cw, rt, ping, se, sc, ot, bf] = text.split(',')
  const read = (value: string | undefined, fallback: number) =>
    value === undefined || value === '' ? fallback : Number(value)
  const { cancel, swap } = DEFAULT_TIMING
  return {
    cancel: { allowance: read(ca, cancel.allowance), minimum: read(cm, cancel.minimum) },
    swap: { allowance: read(sa, swap.allowance), minimum: read(sm, swap.minimum) },
    cooldownWindow: read(cw, DEFAULT_TIMING.cooldownWindow),
    reaction: read(rt, DEFAULT_TIMING.reaction),
    roundTrip: read(ping, DEFAULT_TIMING.roundTrip),
    start: {
      energy: read(se, Number(DEFAULT_TIMING.start.energy)) !== 0,
      concerto: read(sc, Number(DEFAULT_TIMING.start.concerto)) !== 0,
    },
    overtime: read(ot, DEFAULT_TIMING.overtime),
    startBuffs: bf === undefined || bf === '' ? [] : bf.split(';'),
  }
}

function useTiming(params: URLSearchParams): Timing {
  const text = TIMING_KEYS.map((key) => params.get(key) ?? '').join(',')
  return useMemo(() => timingOf(text), [text])
}

/** Writes the changed state parameters (`EditorParamsProvider`: kept in the page, not the address). */
/** `key`: changes with the same key close together are one undo step (`useRowHistory.record`) */
type Step = { key?: string | undefined }

/**
 * Changes the editor's parameters. Every change is an undo step of the whole state (rows, team, builds, settings),
 * recorded before it; a change that changes nothing is none.
 */
function paramUpdater(params: URLSearchParams, setParams: SetEditorParams, record: (key?: string) => void) {
  return (changes: Record<string, string>, step: Step = {}) => {
    if (Object.entries(changes).every(([key, value]) => params.get(key) === value)) {
      return
    }
    record(step.key)
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) => next.set(key, value))
        return next
      },
      { replace: true },
    )
  }
}

/**
 * Sets a team member's build (the Characters tab, the team card); the default one leaves the link. `nextRows`: the
 * rows the same step leaves (a new main echo renames its rows), one undo step with it.
 */
function buildSetter(
  builds: Map<number, CharacterBuild>,
  encoded: string,
  update: ReturnType<typeof paramUpdater>,
) {
  return (id: number, build: CharacterBuild, nextRows?: SimRow[]) => {
    const k = encodeBuilds(new Map([...builds, [id, build]]))
    if (nextRows === undefined || encodeRows(nextRows) === encoded) {
      update({ k })
      return
    }
    update({ k, r: encodeRows(nextRows) })
  }
}

/** Whole-state loads, each one undo step: a rotation over this one (the run import), or every build at once. */
function loader(update: ReturnType<typeof paramUpdater>) {
  return {
    /** `info`: the run the rotation came from; `startBuffs`: the buffs it had on from the start */
    load: (
      rows: SimRow[],
      members: number[],
      builds: Map<number, CharacterBuild>,
      info?: ImportInfo,
      startBuffs?: string[],
    ) =>
      update({
        r: encodeRows(rows),
        t: members.join(','),
        k: encodeBuilds(builds),
        ...(info === undefined ? {} : { im: JSON.stringify(info) }),
        ...(startBuffs === undefined ? {} : { bf: startBuffs.join(';') }),
      }),
    /** the Import tab's Load all builds */
    setBuilds: (next: Map<number, CharacterBuild>) => update({ k: encodeBuilds(next) }),
  }
}

/** The recorded run the rotation was imported from (the link's `im`); none: not imported. */
function useImported(text: string | null): ImportInfo | null {
  return useMemo(() => (text === null || text === '' ? null : (JSON.parse(text) as ImportInfo)), [text])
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
  roundTrip,
  // a rotation saved before the start settings has none: the defaults
  start = DEFAULT_TIMING.start,
  // a rotation saved before the overtime has none: 0
  overtime = DEFAULT_TIMING.overtime,
  startBuffs = [],
}: Timing): Record<string, string> {
  return {
    ca: String(cancel.allowance),
    cm: String(cancel.minimum),
    sa: String(swap.allowance),
    sm: String(swap.minimum),
    cw: String(cooldownWindow),
    rt: String(reaction),
    ping: String(roundTrip),
    se: start.energy ? '1' : '0',
    sc: start.concerto ? '1' : '0',
    ot: String(overtime),
    bf: startBuffs.join(';'),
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

const unpicked = (row: SimRow) => row.ability === null

/** The rows the run plays: a row with no skill yet is left out (the table lines its data up, `rowDataOf`). */
function usePlayed(rows: SimRow[]): SimRow[] {
  return useMemo(() => (rows.some(unpicked) ? rows.filter((row) => !unpicked(row)) : rows), [rows])
}

/** The run as the page shows it: none while there are no rows. */
function shownRun(empty: boolean, run: ReturnType<typeof useRun>) {
  return {
    result: empty ? ({ state: 'idle' } as const) : run.result,
    timeline: empty ? null : lastOf(run.result),
    position: run.position,
  }
}

/** The page's undo history (a step is the whole editor state) and the updater that records into it. */
function useEditing(params: URLSearchParams, setParams: SetEditorParams) {
  const history = useRowHistory(params.toString(), (text) =>
    setParams(new URLSearchParams(text), { replace: true }),
  )
  return { history, update: paramUpdater(params, setParams, history.record) }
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
  const team = useTeam(teamText, rows)
  const buildText = params.get('k') ?? ''
  const builds = useMemo(() => decodeBuilds(buildText), [buildText])
  const kit = useMemo(() => kitOf(builds, team), [builds, team])
  const imported = useImported(params.get('im'))
  const [again, setAgain] = useState(0)
  const run = useRun(usePlayed(rows), { fps, enemyGap, timing, kit, again })
  const askOptions = useOptionsAsker({ rows, fps, enemyGap, timing, kit, gate: run.gate })

  const { history, update } = useEditing(params, setParams)

  return {
    fps,
    enemyGap,
    timing,
    askOptions,
    rows,
    team,
    ...shownRun(rows.every(unpicked), run),
    ...avgCritOf(params, update),
    setFps: (value: number) => update({ fps: String(value) }, { key: 'fps' }),
    setEnemyGap: (value: number) => update({ gap: String(value) }, { key: 'gap' }),
    setTiming: (value: Timing) => update(timingParams(value), { key: 'timing' }),
    /** `key`: edits with the same key close together are one undo step (a typed frame: its run waits to settle) */
    setRows: (next: SimRow[], key?: string) => {
      const text = encodeRows(next)
      if (text !== encoded) {
        run.hurry(key === undefined)
        update({ r: text }, { key })
      }
    },
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    /** Runs the rotation again as it is, in full from frame 0 (the toolbar's Recalculate). */
    recalculate: () => setAgain((count) => count + 1),
    builds,
    setBuild: buildSetter(builds, encoded, update),
    ...loader(update),
    imported,
    /** The team's slots in order, the empty ones null; `joined`: the builds its new members start with. */
    setTeam: (slots: (number | null)[], joined: Map<number, CharacterBuild> = new Map()) =>
      update(teamParams(slots, builds, joined)),
  }
}
