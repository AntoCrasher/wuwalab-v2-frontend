import type { FormulaValues } from '@/lib/sim/simBuffTimeTypes'
import { withFormulaValues } from '@/lib/sim/simBuffValues'
import type { SimHit, SimTimeline } from '@/lib/sim/simTypes'

/** What a run gives with other echoes on (`/api/engine/evaluate`, a published copy's `figures`), its hits the run's in number and order. */
export type Evaluated = Pick<SimTimeline, 'result' | 'energy' | 'heals'> & {
  hits: Pick<SimHit, 'dmg' | 'breakdown'>[]
  stats: NonNullable<SimTimeline['stats']>
  resources: NonNullable<SimTimeline['resources']>
  formulaValues?: FormulaValues
}

/** The run with those figures: each hit keeps the row the page placed it in (`echoesOnCharacterLanes`). */
export function withEvaluated(timeline: SimTimeline, evaluated: Evaluated): SimTimeline {
  return {
    ...withFormulaValues(timeline, evaluated.formulaValues),
    hits: timeline.hits.map((hit, index) => ({ ...hit, ...evaluated.hits[index], row: hit.row })),
    result: evaluated.result,
    stats: evaluated.stats,
    resources: evaluated.resources,
    energy: evaluated.energy ?? [],
    heals: evaluated.heals ?? timeline.heals ?? [],
  }
}
