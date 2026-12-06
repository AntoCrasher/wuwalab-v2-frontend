import type { BuffHolder } from './simBuffTimeTypes'
import { gameFrame, type SimTimeline } from './simTypes'

export type BuffPlace = { holder: BuffHolder; character: number; buff: number }

/** The enemy's and the team's are keyed by the buff alone (`SimBuffTimes`). */
function isAt(one: BuffPlace, place: BuffPlace): boolean {
  return (
    one.buff === place.buff &&
    one.holder === place.holder &&
    (place.holder !== 'character' || one.character === place.character)
  )
}

/** Only a character's clock stops in a time stop. */
function framesTo(holder: BuffHolder, from: number, to: number, stops: [number, number][]): number {
  return holder === 'character' ? gameFrame(to, stops) - gameFrame(from, stops) : to - from
}

type Cooling = { spans: [number, number][]; holder?: BuffHolder }

/** The frames left on the cooldown at the frame; null when ready. A passive's runs on its character's clock. */
export function cooldownLeft(one: Cooling, frame: number, stops: [number, number][]): number | null {
  const span = one.spans.find(([start, end]) => frame >= start && frame < end)
  return span === undefined ? null : framesTo(one.holder ?? 'character', frame, span[1], stops)
}

/** The longest of the buff's effect cooldowns running at the frame; null when none is. */
export function effectCooldownAt(timeline: SimTimeline, place: BuffPlace, frame: number): number | null {
  const left = (timeline.effectCooldowns ?? [])
    .filter((one) => isAt(one, place))
    .map((one) => cooldownLeft(one, frame, timeline.stops))
    .filter((one) => one !== null)
  return left.length === 0 ? null : Math.max(...left)
}

/** The frames until the buff's next period, if it runs one before `until` (its span's end). */
export function nextPeriodAt(
  timeline: SimTimeline,
  place: BuffPlace,
  frame: number,
  until: number,
): number | null {
  const row = (timeline.buffPeriods ?? []).find((one) => isAt(one, place))
  const next = row?.ticks.find((tick) => tick > frame && tick <= until)
  return next === undefined ? null : framesTo(place.holder, frame, next, timeline.stops)
}
