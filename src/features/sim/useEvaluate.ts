import { useEffect, type RefObject } from 'react'
import type { KitSettings } from '@/lib/sim/simBuild'
import type { FormulaValues } from '@/lib/sim/simBuffTimeTypes'
import { withFormulaValues } from '@/lib/sim/simBuffValues'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { runKeyOf, statsKeyOf, type Shown } from './runKeys'
import type { RunState } from './runState'

const RERUN = 409

type Evaluated = Pick<SimTimeline, 'hits' | 'result'> & {
  stats: NonNullable<SimTimeline['stats']>
  resources: NonNullable<SimTimeline['resources']>
  energy?: NonNullable<SimTimeline['energy']>
  formulaValues?: FormulaValues
}

/** The kept run with these echo sets (`/api/engine/evaluate`); `rerun`: it cannot be, the page runs instead. */
async function evaluate(evaluation: string, kit: KitSettings): Promise<Evaluated | 'rerun'> {
  const builds = Object.fromEntries(
    Object.entries(kit.builds).flatMap(([id, build]) =>
      build.echoSet === null ? [] : [[id, { echoSet: build.echoSet }]],
    ),
  )
  const response = await fetch('/api/engine/evaluate', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ evaluation, builds }),
  })
  if (response.status === RERUN) {
    return 'rerun'
  }
  const body = (await response.json()) as Evaluated & { error?: string }
  if (!response.ok) {
    throw new Error(body.error ?? `/api/engine/evaluate answered ${response.status}`)
  }
  return body
}

type Input = {
  result: RunState
  setResult: (state: RunState) => void
  kit: KitSettings
  /** the echo stats the timeline on screen holds */
  shown: RefObject<Shown | null>
  /** the change needs a run after all: the kept run is gone, or it touched what a run holds */
  rerun: () => void
}

/**
 * A change of echo stats alone, evaluated on the kept run with no engine run (echo-builds.md 3): the hits, the result,
 * the stats and the Energy readouts are swapped in, each hit keeping the row the page placed it in (`echoesOnCharacterLanes`). When the
 * server cannot (409) the page runs, saying nothing.
 */
export function useEvaluate({ result, setResult, kit, shown, rerun }: Input) {
  const key = statsKeyOf(kit)
  const run = runKeyOf(kit)
  useEffect(() => {
    // a change that needs a run is the run's (`useRun`); only the echo stats of the run on screen are evaluated
    if (
      result.state !== 'done' ||
      shown.current === null ||
      shown.current.run !== run ||
      shown.current.stats === key
    ) {
      return
    }
    const { timeline, totalMs, rate } = result
    if (typeof timeline.evaluation !== 'string') {
      rerun()
      return
    }
    let live = true
    const drawn = (evaluated: Evaluated | 'rerun') => {
      if (!live) {
        return
      }
      if (evaluated === 'rerun') {
        rerun()
        return
      }
      shown.current = { run, stats: key }
      const hits = evaluated.hits.map((hit, index) => ({ ...hit, row: timeline.hits[index]?.row ?? hit.row }))
      const next = {
        ...withFormulaValues(timeline, evaluated.formulaValues),
        hits,
        result: evaluated.result,
        stats: evaluated.stats,
        resources: evaluated.resources,
        energy: evaluated.energy ?? [],
      }
      setResult({ state: 'done', timeline: next, totalMs, rate })
    }
    evaluate(timeline.evaluation, kit)
      .then(drawn)
      .catch((error: unknown) => {
        if (live) {
          setResult({ state: 'error', message: error instanceof Error ? error.message : String(error) })
        }
      })
    return () => {
      live = false
    }
  }, [key, run, result, kit, shown, rerun, setResult])
}
