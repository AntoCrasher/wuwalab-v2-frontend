import type { BuffNames } from '../buffTypes'
import type { SimSpanRow, SimTimeline } from './simTypes'

/** The timeline with each buff row named as the buff catalog has it (its id until named), and its effect attached. */
export function namedBuffs(timeline: SimTimeline, names: BuffNames): SimTimeline {
  const buffs = timeline.buffs.map((row): SimSpanRow => {
    const named = names[row.label]
    return named === undefined
      ? row
      : { ...row, label: named.name, effect: { text: named.effect, max: named.max } }
  })
  return { ...timeline, buffs }
}

/** The buff's stack count at the frame: its last change at or before it (1 before any is known). */
export function stacksAt(row: SimSpanRow, frame: number): number {
  let stacks = 1
  for (const [at, count] of row.stacks ?? []) {
    if (at > frame) {
      break
    }
    stacks = count
  }
  return stacks
}
