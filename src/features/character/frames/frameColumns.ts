import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'

/** How the table reads the resources: the forte gauges the kit uses, their maxes, on-cast alone or with every hit. */
export type FrameView = {
  slots: number[]
  maxes: number[]
  totals: boolean
  /** the Toughness columns shown (the bar's toggle) */
  toughness: boolean
  /** every ability's name by id: a setup names abilities from any section */
  names: Record<number, string>
  /** the admin pages: what a hit row's switches do */
  hitSwitches?: HitSwitches | undefined
}

/** Sets a hit's switch, then the frames reload. */
export type HitSwitch = (ability: AbilityFrames, hit: FrameHit, on: boolean) => Promise<unknown>

/**
 * `lands`: the hit lands, or the sim takes it for a miss. Characters' abilities only: `jcc`, a jump in its hitlag can
 * be a JCC; `swap`, a swap with no typed frame waits for it (one hit per ability).
 */
export type HitSwitches = { lands: HitSwitch; jcc?: HitSwitch; swap?: HitSwitch }

type Resource = 'energy' | 'concerto' | 'offTune'

const HIT_FIELD: Record<Resource, keyof FrameHit> = {
  energy: 'energy',
  concerto: 'concerto',
  offTune: 'offTune',
}

function hitSum(ability: AbilityFrames, read: (hit: FrameHit) => number | null | undefined): number {
  return (ability.hits ?? []).reduce((sum, hit) => sum + (read(hit) ?? 0), 0)
}

/** A change outside the hits made as the cast starts (frame 0); later ones, a montage's notify, count only in totals. */
const onCastFrame = (at: number) => at <= 0

/** The ability's changes to a resource outside its hits: on the cast frame, or all of them with `totals`. */
function changeSum(ability: AbilityFrames, key: string, totals: boolean): number | null {
  if (ability.changes === undefined) {
    return null
  }
  return ability.changes
    .filter((change) => change.resource === key && !change.set && (totals || onCastFrame(change.at)))
    .reduce((sum, change) => sum + change.amount, 0)
}

/** v1's Concerto / Energy / Off-Tune columns: the on-cast grant, plus every hit's and later change's when `totals`. */
export function resource(ability: AbilityFrames, key: Resource, totals: boolean): number {
  const changed = key === 'offTune' ? 0 : (changeSum(ability, key, totals) ?? ability.onCast?.[key] ?? 0)
  return totals
    ? changed + hitSum(ability, (hit) => hit[HIT_FIELD[key]] as number | null | undefined)
    : changed
}

/** A hit that does nothing but Toughness: no MV, no Concerto, Energy, Off-Tune or forte. */
function toughnessOnly(hit: FrameHit): boolean {
  const none = (value: number | null | undefined) => (value ?? 0) === 0
  return (
    (hit.toughness ?? 0) > 0 &&
    none(hit.mv) &&
    none(hit.concerto) &&
    none(hit.energy) &&
    none(hit.offTune) &&
    (hit.specialEnergy ?? []).every(none)
  )
}

/** The ability as the table shows it: with Toughness off, its toughness-only hits are left out. */
export function shownOf(ability: AbilityFrames, view: FrameView): AbilityFrames {
  return view.toughness
    ? ability
    : {
        ...ability,
        hits: (ability.hits ?? []).filter((hit) => !toughnessOnly(hit)),
        offHits: (ability.offHits ?? []).filter((hit) => !toughnessOnly(hit)),
      }
}

/** The earliest cancel that loses no shown hit: their latest commit, 0 with none. */
export function cancelOf(ability: AbilityFrames): number {
  return Math.max(0, ...(ability.hits ?? []).map((hit) => hit.commit ?? 0))
}

/** The ledger's Toughness column: with the toggle on and Total values (no buff gives Toughness on cast). */
export function toughnessColumn(view: FrameView): boolean {
  return view.toughness && view.totals
}

/** Toughness: every hit's (no buff gives it on cast), whichever values the bar shows. */
export function toughnessOf(ability: AbilityFrames): number {
  return hitSum(ability, (hit) => hit.toughness)
}

/** A forte gauge on the cast: a change, or with `set` where it ends (a buff set it, then what came after added). */
export type ForteValue = { value: number; set: boolean }

/**
 * A forte gauge on the cast, its steps replayed in order with every hit's when `totals`: a buff that sets the gauge
 * makes what came before it not count. Held to the max as the game clamps it (Phoebe's 1506200105 adds 10000 to a 60
 * gauge).
 */
export function forte(ability: AbilityFrames, slot: number, view: FrameView): ForteValue {
  const steps = (
    ability.onCast?.forteSteps?.[slot - 1] ?? [[0, false, ability.onCast?.forte[slot - 1] ?? 0]]
  ).filter(([at]) => view.totals || onCastFrame(at))
  const hits = view.totals
    ? (ability.hits ?? []).map((hit): [number, boolean, number] => [
        hit.at,
        false,
        hit.specialEnergy?.[slot - 1] ?? 0,
      ])
    : []
  const max = view.maxes[slot - 1] ?? 0
  const clamp = (value: number, low: number) => (max > 0 ? Math.max(low, Math.min(max, value)) : value)
  let out: ForteValue = { value: 0, set: false }
  for (const [, isSet, amount] of [...steps, ...hits].sort((a, b) => a[0] - b[0])) {
    out = isSet
      ? { value: clamp(amount, 0), set: true }
      : { value: clamp(out.value + amount, out.set ? 0 : -max), set: out.set }
  }
  return out
}

function spanTotal(spans: [number, number][] | undefined): number {
  return (spans ?? []).reduce((sum, [start, end]) => sum + (end - start), 0)
}

/** TStop and MStop: the frames the ability's time stops and motion stops last. */
export function stopTotals(ability: AbilityFrames): { time: number; motion: number } {
  return { time: spanTotal(ability.summary?.timeStops), motion: spanTotal(ability.summary?.motionStops) }
}

/** The frame a skill's interrupt level drops to 0 (a summon echo once its summon is out): any skill starts over it. */
export function freeAt(priority: [number, number][]): number | null {
  return priority.find(([, level]) => level <= 0)?.[0] ?? null
}

/**
 * Total frames: where the next attack picked on /admin/abilities really began; none picked, v1's: a jump's input lock
 * release, else where the chain opens, else EndSkill or interrupt level 0 (the sooner), else the end.
 */
export function totalFramesOf(ability: AbilityFrames): number | null {
  const summary = ability.summary
  if (summary === undefined) {
    return null
  }
  const free = freeAt(summary.priority)
  const ends = [free, summary.endSkill].filter((at): at is number => at !== null)
  return (
    summary.next ??
    summary.release ??
    summary.chains[0]?.[0] ??
    (ends.length > 0 ? Math.min(...ends) : summary.end)
  )
}

/** NoSwap: the frame its last no-swap window closes, 0 when it has none. */
export function noSwapEnd(ability: AbilityFrames): number {
  return ability.summary?.noSwap.at(-1)?.[1] ?? 0
}

/** The grid's columns: v1's ledger, a forte column per gauge the kit uses. */
export function gridOf(slots: number[], toughness: boolean): string {
  return [
    'minmax(260px, 1fr)',
    '40px',
    '60px',
    '56px',
    '64px',
    '60px',
    '56px',
    '56px',
    '72px',
    '68px',
    '70px',
    ...(toughness ? ['76px'] : []),
    ...slots.map(() => '56px'),
    '52px',
    '96px',
  ].join(' ')
}
