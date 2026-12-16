import type { SimCast, SimHit, SimTimeline } from './simTypes'

/** the shared skills a Q press casts to put an echo body out (PhantomUtil.GetEntityVisionSkillId) */
const BODY_Q_SKILLS = [200001, 200002, 200003]

/** below this a Q's own skill has no length to draw: a summon's ends as it begins */
const NO_LENGTH = 1

/**
 * An echo body's cast and the Q cast of its character that put the body out (the last one begun by then); `own`: the
 * echo's own Q skill, whose GA begins the body on the character's vision entity (Mech Abomination's 230003): its body
 * runs beside the Q, as a summon's does.
 */
type Pair = { body: SimCast; q: SimCast; own: boolean }

function pairsOf(casts: SimCast[]): Pair[] {
  return casts.flatMap((body): Pair[] => {
    if (body.echo === undefined) {
      return []
    }
    const own = casts.find(
      (one) =>
        one.echo === undefined &&
        one.character === body.character &&
        body.row >= 0 &&
        one.row === body.row &&
        (one.skill === null || !BODY_Q_SKILLS.includes(one.skill)),
    )
    if (own !== undefined) {
      return [{ body, q: own, own: true }]
    }
    const q = casts.findLast(
      (one) =>
        one.echo === undefined &&
        one.character === body.character &&
        one.skill !== null &&
        BODY_Q_SKILLS.includes(one.skill) &&
        one.start <= body.start,
    )
    return q === undefined ? [] : [{ body, q, own: false }]
  })
}

function transforms({ q, own }: Pair): boolean {
  return !own && q.end - q.start > NO_LENGTH
}

/** The row a body's cast and its hits go under: a stage's own, else its Q's. */
function rowOf({ body, q }: Pair): number {
  return body.row >= 0 ? body.row : q.row
}

/**
 * A transform's stage as a cast of its character; the last one carries the Q's EndSkill, where the next row starts,
 * and ends with the Q: the body dissolves for 0.3 s after the transform (its skill runs on until it is gone), which
 * is no part of the bar, and a hit it still makes then is a lingering one (Anton, 2026-11-29).
 */
function staged(pair: Pair, last: boolean): SimCast {
  const { echo: _echo, ...cast } = pair.body
  if (!last) {
    return { ...cast, row: rowOf(pair) }
  }
  return { ...cast, row: rowOf(pair), endSkill: pair.q.endSkill, end: barEnd(pair) }
}

/** the Q cast was cut by the ability after it (`SimCast.ended`) */
const CUT = 'cut'

/**
 * Where the last stage's bar ends. The Q cut by the next ability: there, so the stand-up after the transform is part
 * of the bar and nothing is left empty before the next one (a stage that ends the transform early ends as it begins,
 * Stonewall Bracer 2). Else the body's own end, never past the Q's.
 */
function barEnd({ body, q }: Pair): number {
  return q.ended === CUT ? Math.max(q.end, body.start) : Math.min(body.end, Math.max(q.end, body.start))
}

function castsOf(casts: SimCast[], pairs: Pair[]): SimCast[] {
  const replaced = new Set(pairs.filter(transforms).map((pair) => pair.q))
  return casts.flatMap((cast) => {
    if (replaced.has(cast)) {
      return []
    }
    const pair = pairs.find((one) => one.body === cast)
    if (pair === undefined) {
      return [cast]
    }
    const last = pairs.findLast((one) => one.q === pair.q) === pair
    return transforms(pair) ? [staged(pair, last)] : []
  })
}

/** A body's hit with no row, under the row its cast is drawn with: the last body cast of its character begun by then. */
function hitOf(hit: SimHit, pairs: Pair[]): SimHit {
  const pair = pairs.findLast((one) => one.body.character === hit.character && one.body.start <= hit.at)
  // the run gives a body's hit its Q's or its stage's row: only one without a row is placed here
  const own = hit.row === null || hit.row < 0
  return pair === undefined || !own ? hit : { ...hit, row: transforms(pair) ? rowOf(pair) : pair.q.row }
}

/**
 * The run with each echo body folded into its character's casts (Anton, 2026-11-29: no lane of its own), for the
 * timeline and the table alike: a row's length and hits are read from these casts.
 * - A transform: the Q's long bar gives way to the body's stages, one bar each with its hits, the last one carrying
 *   the Q's EndSkill.
 * - A summon: the body's cast is not shown, its hits trail the Q's mark.
 * - A character's companion finishing a cut attack (`SimCast.companion`): its cast is not shown, its hits stay under
 *   the cut attack's row.
 * - A cast the game's own trigger began (`SimCast.triggered`): not shown.
 */
export function echoesOnCharacterLanes(timeline: SimTimeline): SimTimeline {
  const casts = timeline.casts.filter((cast) => cast.companion === undefined && cast.triggered !== true)
  const pairs = pairsOf(casts)
  if (pairs.length === 0) {
    return casts.length === timeline.casts.length ? timeline : { ...timeline, casts }
  }
  return {
    ...timeline,
    casts: castsOf(casts, pairs),
    hits: timeline.hits.map((hit) => hitOf(hit, pairs)),
  }
}
