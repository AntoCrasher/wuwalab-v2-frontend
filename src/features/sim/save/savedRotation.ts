import type { Author } from '@/lib/authors'
import type { PublishState, RotationRights } from '@/lib/publishing'
import type { Verification } from '@/lib/verification'
import { encodeBuilds, type CharacterBuild } from '@/lib/sim/simBuild'
import { gatherHits, spreadHits } from '@/lib/sim/importHits'
import type { ImportInfo } from '@/lib/sim/runImport'
import { loopText, NO_LOOP, type Loop } from '@/lib/sim/simLoop'
import type { SimRow } from '@/lib/sim/simTypes'
import { encodeRows } from '../simFormat'
import { timingParams } from '../simTiming'
import type { Timing } from '@/lib/sim/timing'

/** A rotation's state as `/api/rotations` sends and takes it: the sim's own shapes, rows by ability name. */
export type SavedSim = {
  team: (number | null)[]
  builds: Record<string, CharacterBuild>
  rows: SimRow[]
  /** where the loop markers stand; none: both above the first row */
  loop?: Loop
  /**
   * `start`: the start settings (full Energy, full Concerto). The backend keeps them here, beside `timing`, not in
   * it: sent and read here, or a save drops them and the saved result is worked out with the defaults.
   */
  settings: { fps: number; enemyGap: number; timing: Timing; start?: Timing['start']; startBuffs?: string[] }
  /** the rows whose ability is gone (deleted in the admin): they load with no name, to be picked again */
  missing?: number[]
  /** the recorded run the rotation was imported from; none: not imported */
  import?: ImportInfo
}

export type RotationResultSummary = {
  durationFrames: number
  totalDamage: number
  dps: number
  calculatedAt: string
}

export type LoadedRotation = {
  id: number
  /** v1's rotation type (Solo, Duo, Basic ... Godly), none for a full team that picked none */
  type: string | null
  /** v1's extra info, e.g. "5 Lib 3 Forte" */
  extraInfo: string | null
  description: string | null
  videoUrl: string | null
  authors: Author[]
  characters: number[]
  updatedAt: string
  state: PublishState
  publishedAt: string | null
  access: RotationRights
  verification: Verification
  result: RotationResultSummary | null
  sim: SavedSim
  /** the members whose stored echo set changed since they copied it: they now hold its current echoes */
  echoSetsUpdated?: { character: number; name: string; set: string }[]
}

const TEAM_SLOTS = 3

/**
 * The sim's link for a saved state: team slots, builds, rows, frame rate, enemy gap and timing, through the same
 * encoders the sim writes its link with, so the same state is always the same text (what tells unsaved changes).
 */
export function paramsOf(saved: SavedSim): URLSearchParams {
  const slots = Array.from({ length: TEAM_SLOTS }, (_, index) => saved.team[index] ?? null)
  // a rotation stored before builds carried echoes has no `echoSet`: none
  const builds = new Map(
    Object.entries(saved.builds).map(
      ([id, build]) =>
        [
          Number(id),
          {
            ...build,
            echoSet: build.echoSet ?? null,
            echoLink: build.echoLink ?? null,
            mode: build.mode ?? 1,
          },
        ] as const,
    ),
  )
  const { rows, rowHits } = gatherHits(saved.rows)
  const query = new URLSearchParams({
    t: slots.map((id) => (id === null ? '' : String(id))).join(','),
    k: encodeBuilds(builds),
    r: encodeRows(rows),
    lp: loopText(saved.loop ?? NO_LOOP),
    fps: String(saved.settings.fps),
    gap: String(saved.settings.enemyGap),
    ...timingParams({
      ...saved.settings.timing,
      start: saved.settings.start ?? saved.settings.timing.start,
      startBuffs: saved.settings.startBuffs ?? [],
    }),
  })
  if (saved.import !== undefined) {
    query.set('im', JSON.stringify({ ...saved.import, rowHits }))
  }
  return query
}

/** The editor's state as a save sends it. */
export function savedOf(sim: {
  team: (number | null)[]
  builds: Map<number, CharacterBuild>
  rows: SimRow[]
  loop: Loop
  fps: number
  enemyGap: number
  timing: Timing
  imported: ImportInfo | null
}): SavedSim {
  const { rowHits, ...imported } = sim.imported ?? {}
  return {
    team: sim.team,
    builds: Object.fromEntries(sim.builds),
    rows: spreadHits(sim.rows, rowHits ?? {}),
    ...(sim.loop.start === 0 && sim.loop.end === 0 ? {} : { loop: sim.loop }),
    settings: {
      fps: sim.fps,
      enemyGap: sim.enemyGap,
      timing: sim.timing,
      start: sim.timing.start,
      ...(sim.timing.startBuffs.length === 0 ? {} : { startBuffs: sim.timing.startBuffs }),
    },
    ...(sim.imported === null ? {} : { import: imported as ImportInfo }),
  }
}
