import { streamJson } from '@/lib/api'
import type { CharacterBuild } from './simBuild'
import type { SimRow } from './simTypes'
import type { RowHits } from './importHits'

/** One recorded cut: the frame the cast started in the run, what cut it, and the cast's own frames (60 fps). */
export type BlockedCase = {
  row: number
  start: number
  by: { character: number; ability: string }
  /** the frame of the cast it was cut at */
  next: number
  /** the earliest frame a normal cancel loses no hit; null: not known */
  earliestCancel: number | null
}

/** A cancel the recording needs on an ability whose cancel flag is off: the import stops on any. */
export type BlockedCancel = {
  character: number
  ability: string
  abilityId: number
  type: string
  count: number
  frames: number[]
  cases: BlockedCase[]
}

/** A character's build as the run recorded it, for showing: what the tracker's Build tab shows. */
export type RecordedBuild = {
  level: number
  sequence: number
  weapon: { id: number; name: string; level: number; rank: number } | null
  sets: { name: string; pieces: number }[]
  stats: { name: string; text: string }[]
  echoes: {
    slot: number
    name: string
    cost: number
    level: number
    set: string
    main: string[]
    subs: string[]
  }[]
}

export type ImportedMember = {
  character: number
  name: string
  damage?: number
  hits?: number
  /** the run's build in the sim's own shape, ready to load; null: the run file has none */
  build?: CharacterBuild | null
  recordedBuild?: RecordedBuild | null
  buildNotes?: string[]
}

/** The recorded run a rotation was imported from, kept with the rotation (`sim.import`). */
export type ImportInfo = {
  run: {
    id: string
    label: string | null
    startedAtMs: number | null
    gameTimeS: number | null
    damage: number
    team: ImportedMember[]
  }
  dropped: { reason: string; count: number }[]
  notes: string[]
  /** the recorded crit hits no row holds (counted, not compared), and how many crit hits the run had */
  hits?: { loose: number[][]; counts: Record<string, number> }
  /** the rows' recorded crit hits, by the row's recorded frame: the editor's copy, a save puts them on the rows */
  rowHits?: RowHits
}

/** `/api/engine/import-run`'s answer: a tracker run as a rotation, or why it stopped (`blocked`, then no rows). */
export type RunImport = {
  team: ImportedMember[]
  import: ImportInfo
  blocked?: BlockedCancel[]
  /** the start buffs the run had on (its Matrix buffs), as the rotation's start buffs */
  startBuffs?: string[]
  rows?: SimRow[]
}

/** Where an import stands: its step's label, and how far that step is. */
export type ImportProgress = { step: string; label: string; done: number; total: number }

type Line = { progress?: ImportProgress; result?: RunImport; error?: string }

/** Imports a run file, each progress line handed over as it arrives. */
export async function importRun(
  run: unknown,
  onProgress: (progress: ImportProgress) => void,
): Promise<RunImport> {
  let answer: RunImport | null = null
  await streamJson('/api/engine/import-run', run, (raw) => {
    const line = raw as Line
    if (line.progress !== undefined) {
      onProgress(line.progress)
    }
    if (line.error !== undefined) {
      throw new Error(line.error)
    }
    answer = line.result ?? answer
  })
  if (answer === null) {
    throw new Error('The import gave no answer')
  }
  return answer
}
