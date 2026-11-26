import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'

/** How the table reads the resources: the forte gauges the kit uses, their maxes, on-cast alone or with every hit. */
export type FrameView = {
  slots: number[]
  maxes: number[]
  totals: boolean
  /** every ability's name by id: a setup names abilities from any section */
  names: Record<number, string>
}

type Resource = 'energy' | 'concerto' | 'offTune'

const HIT_FIELD: Record<Resource, keyof FrameHit> = {
  energy: 'energy',
  concerto: 'concerto',
  offTune: 'offTune',
}

function hitSum(ability: AbilityFrames, read: (hit: FrameHit) => number | null | undefined): number {
  return (ability.hits ?? []).reduce((sum, hit) => sum + (read(hit) ?? 0), 0)
}

/** v1's Concerto / Energy / Off-Tune columns: the on-cast grant, plus every hit's when `totals`. */
export function resource(ability: AbilityFrames, key: Resource, totals: boolean): number {
  const onCast = key === 'offTune' ? 0 : (ability.onCast?.[key] ?? 0)
  return totals ? onCast + hitSum(ability, (hit) => hit[HIT_FIELD[key]] as number | null | undefined) : onCast
}

/** A forte gauge's change, held to its max as the game clamps it (Phoebe's 1506200105 adds 10000 to a 60 gauge). */
export function forte(ability: AbilityFrames, slot: number, view: FrameView): number {
  const onCast = ability.onCast?.forte[slot - 1] ?? 0
  const value = view.totals ? onCast + hitSum(ability, (hit) => hit.specialEnergy?.[slot - 1]) : onCast
  const max = view.maxes[slot - 1] ?? 0
  return max > 0 ? Math.max(-max, Math.min(max, value)) : value
}

function spanTotal(spans: [number, number][] | undefined): number {
  return (spans ?? []).reduce((sum, [start, end]) => sum + (end - start), 0)
}

/** TStop and MStop: the frames the ability's time stops and motion stops last. */
export function stopTotals(ability: AbilityFrames): { time: number; motion: number } {
  return { time: spanTotal(ability.summary?.timeStops), motion: spanTotal(ability.summary?.motionStops) }
}

/** NoSwap: the frame its last no-swap window closes, 0 when it has none. */
export function noSwapEnd(ability: AbilityFrames): number {
  return ability.summary?.noSwap.at(-1)?.[1] ?? 0
}

/** The grid's columns: v1's ledger, a forte column per gauge the kit uses. */
export function gridOf(slots: number[]): string {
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
    ...slots.map(() => '56px'),
    '52px',
    '96px',
  ].join(' ')
}
