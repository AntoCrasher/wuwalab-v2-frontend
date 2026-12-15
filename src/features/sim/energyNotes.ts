import { energyPlan, MAIN, ROLL, rollsOf } from '@/lib/echo/energyPlan'
import { echoRegen } from '@/lib/echo/echoRegen'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimTimeline, SimWarning } from '@/lib/sim/simTypes'
import type { Member } from './simTeam'

const percent = (units: number) => `${(units / 100).toFixed(1)}%`

/** What a cast's need says of the build (v1's row warnings); null: the role's ER rolls cover it. */
function noteOf(member: Member, needed: number | null): string | null {
  if (needed === null) {
    return 'Energy cannot fill: nothing Energy Regen scales was gained since the last Liberation'
  }
  const plan = energyPlan(needed, member)
  const rolls = rollsOf(member)
  if (plan.short) {
    return `Energy cannot fill: ${percent(needed)} Energy Regen needed from echoes, more than two ER 3-costs and ${rolls} ER rolls give`
  }
  if (!plan.forced) {
    return null
  }
  const two = plan.mains > 1
  const reach = (two ? MAIN : 0) + rolls * ROLL
  return (
    `${member.label} needs ${percent(needed)} Energy Regen from echoes - more than ` +
    `${two ? 'one ER 3-cost and ' : ''}${rolls} ER rolls give (${percent(reach)}), ` +
    `so the build uses ${two ? 'two ER 3-cost echoes' : 'an ER 3-cost echo'}`
  )
}

/** The row of the member's latest cast started by then: the one that spent the Energy. */
function rowAt(timeline: SimTimeline, character: number, at: number): number | null {
  let found: { row: number; start: number } | null = null
  for (const { row, character: caster, start } of timeline.casts) {
    if (caster === character && row >= 0 && start <= at + 1e-3 && (found === null || start >= found.start)) {
      found = { row, start }
    }
  }
  return found?.row ?? null
}

/**
 * The run with a note on each Liberation that puts an ER 3-cost on the build, or that no build fills: advisory, the
 * cast goes ahead. `builds`: what the echoes worn give now, which the engine's needs count from.
 */
export function withEnergyNotes(
  timeline: SimTimeline | null,
  team: Member[],
  builds: Map<number, CharacterBuild>,
  options: EchoOptions,
): SimTimeline | null {
  const notes: SimWarning[] = (timeline?.energy ?? []).flatMap((energy) => {
    const member = team.find((one) => one.id === energy.character)
    if (timeline === null || member === undefined) {
      return []
    }
    const worn = echoRegen(builds.get(member.id)?.echoSet ?? [], options)
    return energy.casts.flatMap((cast) => {
      const message = noteOf(member, cast.needed === null ? null : cast.needed + worn)
      const row = message === null ? null : rowAt(timeline, member.id, cast.at)
      return message === null || row === null ? [] : [{ row, kind: 'build', message }]
    })
  })
  return timeline === null || notes.length === 0
    ? timeline
    : { ...timeline, warnings: [...(timeline.warnings ?? []), ...notes] }
}
