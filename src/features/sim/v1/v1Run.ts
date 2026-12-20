import { DEFAULT_BUILD, type CharacterBuild } from '@/lib/sim/simBuild'
import type { Loop } from '@/lib/sim/simLoop'
import type { StatusEvent } from '@/lib/sim/simStatuses'
import type { SimCast, SimHit, SimRow, SimSwap, SimTimeline } from '@/lib/sim/simTypes'
import { DEFAULT_TIMING } from '@/lib/sim/timing'
import type { V1Action, V1Detail, V1Hit, V1Hits, V1Tick } from '@/lib/unmigrated'
import type { Evaluated } from '../evaluated'
import type { Contents, Published } from '../view/published'
import type { OpenRotation } from '../view/usePublished'
import { notesOf, tagOf } from './v1Actions'
import { NEGATIVE_STATUS, resultOf, STATUSES, TYPES } from './v1Result'
import { breakdownOf, damageOf } from './v1HitBreakdown'

const TUNES = new Set([11, 12, 14])
const OFF_TUNE = 138
const OFF_TUNE_MAX = 139
const OFF_TUNE_UNIT = 10000

type Played = { row: number; action: V1Action; start: number; character: number }

/** One hit of v1's run in the run's shape: its place, whose it is, its damage and its formula's blocks. */
function hitOf(played: Played, tick: V1Tick, at: number, detail: V1Hit | undefined): SimHit {
  const type = TYPES[tick.type] ?? (STATUSES[tick.type] === undefined ? null : NEGATIVE_STATUS)
  const status = STATUSES[tick.type]
  const credit = status !== undefined ? 'status' : type !== null && TUNES.has(type) ? 'tune' : 'own'
  return {
    at,
    bullet: 0,
    damage: tick.damage,
    row: played.row,
    sub: null,
    character: played.character,
    owner: played.character,
    credit,
    mv: typeof detail?.['mv'] === 'number' ? detail['mv'] : null,
    type,
    dmg: damageOf(credit === 'own' ? detail : undefined, tick.damage),
    ...(status === undefined ? {} : { status }),
    ...(detail === undefined ? {} : { breakdown: breakdownOf(detail) }),
  }
}

/** A row's own hits, spread over its length (v1 kept no frame for them), then its side skills' at their frames. */
function rowHits(played: Played, details: V1Hits): SimHit[] {
  const { action, start } = played
  const own = action.hits ?? []
  const key = String(action.n)
  const length = action.length ?? 0
  const hits = own.map((tick, at) =>
    hitOf(played, tick, start + (length * (at + 1)) / (own.length + 1), details.rows[key]?.[at]),
  )
  const subs = (action.subs ?? []).flatMap((sub, index) =>
    sub.ticks.map((tick, at) => ({
      ...hitOf(
        { ...played, character: sub.characterId ?? played.character },
        tick,
        tick.frame ?? start,
        details.subs[key]?.[index]?.[at],
      ),
      sub: sub.label,
    })),
  )
  return [...hits, ...subs]
}

/** A row's Negative Status damage: each hit, and the status event that lists it under the row. */
function statusHits(
  played: Played,
  details: V1Hits,
  from: number,
): { hits: SimHit[]; events: StatusEvent[] } {
  const hits: SimHit[] = []
  const events: StatusEvent[] = []
  for (const line of played.action.ns ?? []) {
    const who = line.characterId ?? played.character
    line.hits.forEach((tick, at) => {
      const hit = hitOf(
        { ...played, character: who },
        tick,
        tick.frame ?? line.frame,
        details.ns[String(line.index)]?.[at],
      )
      events.push({
        frame: hit.at,
        status: hit.status ?? 0,
        kind: line.detonation ? 'detonate' : 'tick',
        count: 0,
        before: 0,
        after: 0,
        limit: 0,
        by: line.triggerCharacterId ?? line.characterId,
        buff: null,
        route: null,
        row: played.row,
        hit: from + hits.length,
      })
      hits.push({ ...hit, owner: null })
    })
  }
  return { hits, events }
}

function castOf({ row, action, start, character }: Played): SimCast {
  const end = start + (action.length ?? 0)
  return {
    row,
    character,
    name: action.name,
    skill: null,
    start,
    end,
    // a row v1 cut ends before its animation would: the page reads the cut from that
    naturalEnd: action.cancel === null ? end : end + 1,
    ended: '',
    chains: [],
    endSkill: null,
    priority: [],
  }
}

/** v1's Energy, Concerto and Off-Tune cells at each row's cast, as the run's own logs of them. */
function gaugesOf(rows: Played[]) {
  const resources: NonNullable<SimTimeline['resources']> = []
  const enemyStats: NonNullable<SimTimeline['enemyStats']> = []
  const ready = new Map<number, [number, number][]>()
  const energy = new Map<number, number>()
  for (const { action, start, character } of rows) {
    energy.set(character, action.energy ?? energy.get(character) ?? 0)
    resources.push({
      at: start,
      character,
      energy: Math.round((energy.get(character) ?? 0) * 100),
      concerto: Math.round((action.concerto ?? 0) * 100),
    })
    if (action.concertoFull === true) {
      ready.set(character, [
        ...(ready.get(character) ?? []),
        [start, start + Math.max(action.length ?? 0, 1)],
      ])
    }
    if (typeof action.offTune === 'number') {
      const value = Math.round(action.offTune * OFF_TUNE_UNIT)
      enemyStats.push({ at: start, attribute: OFF_TUNE, value })
      if (action.offTuneFull === true) {
        enemyStats.push({ at: 0, attribute: OFF_TUNE_MAX, value })
      }
    }
  }
  const outroReady = [...ready].map(([character, spans]) => ({ character, spans }))
  return { resources, enemyStats: enemyStats.toSorted((a, b) => a.at - b.at), outroReady }
}

function swapsOf(rows: Played[]): SimSwap[] {
  return rows.flatMap((one, at) => {
    const before = rows[at - 1]
    return before === undefined || before.character === one.character
      ? []
      : [{ at: one.start, row: one.row, from: before.character, to: one.character }]
  })
}

/** v1's actions as the page's rows, and where its two loop markers stand among them. */
function rowsOf(actions: V1Action[]): { played: V1Action[]; rows: SimRow[]; loop: Loop } {
  const played = actions.filter((action) => action.marker === null)
  const before = (marker: string) => {
    const at = actions.findIndex((action) => action.marker === marker)
    return at === -1 ? 0 : actions.slice(0, at).filter((action) => action.marker === null).length
  }
  const rows = played.map((action) => ({
    character: action.characterId ?? 0,
    ability: action.name,
    swapFrame: action.swapFrame,
    cancelFrame: action.cancelFrame ?? (action.cancel === null ? null : (action.usedCancelFrame ?? null)),
    cancelType: action.cancel === null ? null : tagOf(action.cancel).type,
  }))
  return { played, rows, loop: { start: before('loopStart'), end: before('loopEnd') } }
}

/** past the run's own tolerance when it reads a gauge at a frame: rows v1 cast on one frame each keep their own cells */
const APART = 0.002

/** The rows v1's run reached, each a touch after the one before when v1 cast both on one frame. */
function playedOf(actions: V1Action[]): Played[] {
  const rows: Played[] = []
  actions.forEach((action, row) => {
    if (typeof action.start === 'number') {
      const last = rows.at(-1)?.start ?? -1
      const start = Math.max(action.start, last + APART)
      rows.push({ row, action, start, character: action.characterId ?? 0 })
    }
  })
  return rows
}

function timelineOf(detail: V1Detail, actions: V1Action[], details: V1Hits): SimTimeline {
  const rows = playedOf(actions)
  const hits = rows.flatMap((one) => rowHits(one, details))
  const events: StatusEvent[] = []
  for (const one of rows) {
    const status = statusHits(one, details, hits.length)
    hits.push(...status.hits)
    events.push(...status.events)
  }
  const result = resultOf(detail.breakdown?.full, detail.numbers?.dps ?? null)
  return {
    result,
    fps: 60,
    end: Math.max(result.realFrames, ...rows.map((one) => one.start + (one.action.length ?? 0))),
    skillLevel: 10,
    casts: rows.map(castOf),
    hits,
    scale: [],
    stops: [],
    motionStops: [],
    swaps: swapsOf(rows),
    field: [],
    errors: actions.flatMap((action, row) =>
      action.missing ? [{ row, message: 'v1 no longer has this ability.' }] : [],
    ),
    warnings: actions.flatMap((action, row) =>
      // its Intro cancel is on the Intro's own row, which v1 inserts after it
      notesOf({ ...action, introCancel: null }).map((message) => ({
        row,
        kind: 'v1',
        message: `On v1: ${message}`,
      })),
    ),
    buffs: [],
    enemyBuffs: [],
    tags: [],
    events: [],
    statuses: { events, spans: [] },
    ...gaugesOf(rows),
  }
}

function buildsOf(detail: V1Detail): Map<number, CharacterBuild> {
  return new Map(
    detail.team.map(({ characterId, sequence, weapon }) => [
      characterId,
      {
        ...DEFAULT_BUILD,
        sequence,
        weapon:
          weapon === null ? null : { id: weapon.id, level: DEFAULT_BUILD.level, rank: weapon.refinement },
      },
    ]),
  )
}

/** A v1 rotation and its stored result as the read-only rotation page opens a published one: nothing of it is run here. */
export function openOf(detail: V1Detail, details: V1Hits): OpenRotation {
  const { played, rows, loop } = rowsOf(detail.actions)
  const team = detail.team.map((member) => member.characterId)
  const builds = buildsOf(detail)
  const contents: Contents = { team, builds, rows, loop }
  const run = timelineOf(detail, played, details)
  const published: Published = {
    id: detail.id,
    type: detail.type,
    extraInfo: detail.extraInfo,
    description: null,
    videoUrl: detail.videoUrl,
    authors: detail.authors,
    publishedAt: detail.publishedAt,
    verified: detail.verified,
    owner: detail.owner ?? null,
    sim: {
      team,
      builds: Object.fromEntries(builds),
      rows,
      loop,
      settings: { fps: 60, enemyGap: 0, timing: DEFAULT_TIMING },
    },
    builds: null,
    timeline: true,
    access: { edit: false, own: false, publish: false, unpublish: false },
  }
  const figures: Evaluated = {
    result: run.result,
    energy: [],
    heals: [],
    hits: run.hits.map(({ dmg, breakdown }) => ({
      ...(dmg === undefined ? {} : { dmg }),
      ...(breakdown === undefined ? {} : { breakdown }),
    })),
    stats: [],
    resources: run.resources ?? [],
  }
  return { published, contents, run, mix: '', figures }
}
