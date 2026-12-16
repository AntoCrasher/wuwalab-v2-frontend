import { useMemo, useState } from 'react'
import { useEditorParams, type SetEditorParams } from './editorParams'
import type { ImportInfo } from '@/lib/sim/runImport'
import { loopOf, loopText, NO_LOOP, type Loop } from '@/lib/sim/simLoop'
import type { SimRow } from '@/lib/sim/simTypes'
import { decodeRows, encodeRows } from './simFormat'
import { TEAM_SLOTS } from './simTeam'
import { lastOf, useRun } from './useRun'
import { useTiming, timingParams } from './simTiming'
import type { Timing } from '@/lib/sim/timing'
import { useRowHistory } from './table/useRowHistory'
import { useOptionsAsker } from './table/rowOptions'
import { decodeBuilds, encodeBuilds, kitOf, type CharacterBuild } from '@/lib/sim/simBuild'

const DEFAULT_FPS = 120
/** Spec A4: cm from the character to the enemy's surface (the engine adds the enemy's radius). */
const DEFAULT_GAP = 250
/** Rows written before rows carried their character were all this one (or the old `c` parameter's). */
const DEFAULT_CHARACTER = 1506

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
        lp: loopText(NO_LOOP),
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

/** The rows the run plays, as text: a row with no skill yet is left out (the table lines its data up, `rowDataOf`). */
const playedText = (rows: SimRow[]) => encodeRows(rows.filter((row) => !unpicked(row)))

/** The same list until what it plays changes: a new empty row neither starts a run nor restarts one under way. */
function usePlayed(rows: SimRow[]): SimRow[] {
  const text = playedText(rows)
  return useMemo(() => decodeRows(text, DEFAULT_CHARACTER), [text])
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

/** The rows, and where the loop markers stand among them. */
function useRows(params: URLSearchParams, legacy: number) {
  const encoded = params.get('r') ?? ''
  const rows = useMemo(() => decodeRows(encoded, legacy), [encoded, legacy])
  const markers = params.get('lp')
  const loop = useMemo(() => loopOf(markers, rows.length), [markers, rows.length])
  return { encoded, rows, loop }
}

type RowSetter = {
  /** what the run plays now (`playedText`) */
  played: string
  loop: Loop
  update: ReturnType<typeof paramUpdater>
  hurry: (now: boolean) => void
}

/** Sets the rows and the loop markers among them, one undo step; moving a marker or adding an empty row runs nothing. */
function rowSetter({ played, loop, update, hurry }: RowSetter) {
  return (next: SimRow[], key?: string, moved: Loop = loop) => {
    if (playedText(next) !== played) {
      hurry(key === undefined)
    }
    update({ r: encodeRows(next), lp: loopText(loopOf(loopText(moved), next.length)) }, { key })
  }
}

export function useSim() {
  const [params, setParams] = useEditorParams()
  const legacy = Number(params.get('c') ?? DEFAULT_CHARACTER)
  const fps = Number(params.get('fps') ?? DEFAULT_FPS)
  const enemyGap = Number(params.get('gap') ?? DEFAULT_GAP)
  const timing = useTiming(params)
  const { encoded, rows, loop } = useRows(params, legacy)
  const teamText = params.get('t')
  const team = useTeam(teamText, rows)
  const buildText = params.get('k') ?? ''
  const builds = useMemo(() => decodeBuilds(buildText), [buildText])
  const kit = useMemo(() => kitOf(builds, team), [builds, team])
  const imported = useImported(params.get('im'))
  const [again, setAgain] = useState(0)
  const run = useRun(usePlayed(rows), { fps, enemyGap, timing, kit, again })
  const askOptions = useOptionsAsker({ rows, fps, enemyGap, timing, kit, gate: run.gate, again })

  const { history, update } = useEditing(params, setParams)

  return {
    fps,
    enemyGap,
    timing,
    askOptions,
    rows,
    /** where the loop markers stand among the rows */
    loop,
    team,
    ...shownRun(rows.every(unpicked), run),
    ...avgCritOf(params, update),
    setFps: (value: number) => update({ fps: String(value) }, { key: 'fps' }),
    setEnemyGap: (value: number) => update({ gap: String(value) }, { key: 'gap' }),
    setTiming: (value: Timing) => update(timingParams(value), { key: 'timing' }),
    /** `key`: edits with the same key close together are one undo step (a typed frame: its run waits to settle) */
    setRows: rowSetter({ played: playedText(rows), loop, update, hurry: run.hurry }),
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    /** Runs the rotation again as it is, in full from frame 0, and forgets the rows' skill lists (the toolbar's Recalculate). */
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
