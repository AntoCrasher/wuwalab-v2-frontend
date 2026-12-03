import type { EchoSet } from '@/lib/echo/echoSet'
import { generateEchoes, type Generated, type GenRule } from '@/lib/sim/generateEchoes'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { toastError, toastInfo } from '@/ui'
import type { RunState } from './runState'

/** Generate Avg / High for the team (echo-generation.md): why it is off (null: on), and generating on the kept run. */
export type Generator = { off: string | null; run: () => Promise<Generated | null> }

export const RULE_NAMES: Record<GenRule, string> = { avg: 'average (ChemX32)', high: 'high (CN)' }

/**
 * The team's generation on the run on screen: off until a run with hits is done. Null when it failed, said in a
 * notification. A run the server no longer keeps (its cache was cleared, the engine changed) is calculated again
 * (`recalculate`): the button is off until it is done, then generating works.
 */
export function generatorOf(
  result: RunState,
  builds: Map<number, CharacterBuild>,
  recalculate: () => void,
): Generator {
  const timeline = result.state === 'done' ? result.timeline : null
  const evaluation = typeof timeline?.evaluation === 'string' ? timeline.evaluation : null
  const off =
    timeline === null
      ? 'Wait for the run to finish'
      : timeline.hits.length === 0
        ? 'Add some abilities first'
        : evaluation === null
          ? 'Calculate first'
          : null
  const sets: Record<string, EchoSet> = {}
  builds.forEach((build, id) => (build.echoSet === null ? undefined : (sets[String(id)] = build.echoSet)))
  return {
    off,
    run: async () => {
      if (evaluation === null) {
        return null
      }
      try {
        const answer = await generateEchoes(evaluation, sets)
        if (answer === 'rerun') {
          recalculate()
          toastInfo('Recalculating the run', 'The server no longer had it: generate again once it is done')
          return null
        }
        return answer
      } catch (error) {
        toastError('Failed to generate echoes', error)
        return null
      }
    },
  }
}
