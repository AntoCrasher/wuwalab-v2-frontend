import type { AirSpanDraft } from '@/lib/abilityDraft'
import { frames } from '@/lib/gameFormat'

export function point(step: number | null, time: number | null): string {
  return step === null || time === null ? "doesn't land" : `step ${step + 1} at ${frames(time)}`
}

export function rollText(landsInRoll: boolean, freeze: number | null): string {
  if (!landsInRoll) {
    return 'no roll'
  }
  return freeze === null ? 'Land_Roll, not frozen' : `Land_Roll, frozen ${frames(freeze)} after landing`
}

export function swallowedText(swallowed: number | null): string {
  return swallowed === null ? '-' : `${frames(swallowed)} after landing`
}

export function newSpan(spans: AirSpanDraft[]): AirSpanDraft {
  const last = spans.at(-1)
  return {
    fromStep: last?.toStep ?? 0,
    fromTime: last?.toTime ?? 0,
    toStep: null,
    toTime: null,
    landsInRoll: false,
    rollFreezeTime: null,
  }
}
