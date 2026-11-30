import type { AbilityDetail, CastBy, Language } from './adminTypes'
import type { Skill } from './gameTypes'

export const LEAVE_KINDS = ['end', 'notify', 'time'] as const
export type LeaveKind = (typeof LEAVE_KINDS)[number]

export type StepDraft = {
  skillId: number
  montageKey: string | null
  leaveKind: LeaveKind
  leaveNotify: number | null
  leaveTime: number | null
  nextStart: number
}

export type SwapDraft = { step: number; time: number } | null

export type AirSpanDraft = {
  fromStep: number
  fromTime: number
  toStep: number | null
  toTime: number | null
  landsInRoll: boolean
  rollFreezeTime: number | null
}

export type AbilityDraft = {
  names: Record<Language, string>
  /** what the sim shows it as; '' : its full name */
  simName: string
  isDraft: boolean
  castBy: CastBy
  subRow: boolean
  swapIn: number | null
  hardSwap: SwapDraft
  recommendedSwap: SwapDraft
  steps: StepDraft[]
  airSpans: AirSpanDraft[]
}

function leaveKind(kind: string): LeaveKind {
  const known = LEAVE_KINDS.find((candidate) => candidate === kind)
  if (known === undefined) {
    throw new Error(`unknown leave kind ${kind}`)
  }
  return known
}

function swap(step: number | null, time: number | null): SwapDraft {
  return step === null || time === null ? null : { step, time }
}

export function draftOf(ability: AbilityDetail): AbilityDraft {
  return {
    names: { ...ability.names },
    simName: ability.simName ?? '',
    isDraft: ability.isDraft,
    castBy: ability.castBy,
    subRow: ability.subRow,
    swapIn: ability.swapIn,
    hardSwap: swap(ability.hardSwapStep, ability.hardSwapTime),
    recommendedSwap: swap(ability.recommendedSwapStep, ability.recommendedSwapTime),
    steps: ability.path.map((step) => ({
      skillId: step.skillId,
      montageKey: step.montageKey,
      leaveKind: leaveKind(step.leaveKind),
      leaveNotify: step.leaveNotify,
      leaveTime: step.leaveTime,
      nextStart: step.nextStart,
    })),
    airSpans: ability.airSpans.map((span) => ({
      fromStep: span.fromStep,
      fromTime: span.fromTime,
      toStep: span.toStep,
      toTime: span.toTime,
      landsInRoll: span.landsInRoll,
      rollFreezeTime: span.rollFreezeTime,
    })),
  }
}

export function firstStep(skills: Skill[]): StepDraft {
  const skill = skills.find((candidate) => candidate.montages.length > 0)
  const montage = skill?.montages[0]
  if (skill === undefined || montage === undefined) {
    throw new Error('this character has no skill with a montage')
  }
  return stepFor(skill.id, montage.assetKey)
}

export function stepFor(skillId: number, montageKey: string | null): StepDraft {
  return { skillId, montageKey, leaveKind: 'end', leaveNotify: null, leaveTime: null, nextStart: 0 }
}
