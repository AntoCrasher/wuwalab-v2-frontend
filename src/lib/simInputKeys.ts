import type { SimInput, SimTimeline } from './simTypes'

/** What the inputs section shows: each row's key event, and each swap press (on the SWAP key, for the incoming). */
export type InputMark =
  | SimInput
  | {
      key: 'Swap'
      state: 'swap'
      row: number
      character: number
      down: number
      up: null
      fired: null
      at: number
    }

/** the key of a row no key event starts (the skill gate alone holds it) */
export const NO_KEY = 'None'

/** the team's keyboard in lane order (Tune Break: F, 通用交互 in a fight) */
const KEYS = ['Attack', 'Skill', 'Liberation', 'Echo', 'Jump', 'Dodge', 'Tune Break', 'Swap']

const NAMES: Record<string, string> = {
  Attack: 'ATTACK',
  Skill: 'SKILL',
  Liberation: 'LIBERATION',
  Echo: 'ECHO',
  Jump: 'JUMP',
  Dodge: 'DASH',
  'Tune Break': 'TUNE BREAK',
  Swap: 'SWAP',
  [NO_KEY]: 'NO KEY',
}

export function keyOf(mark: InputMark): string {
  return mark.key ?? NO_KEY
}

export function keyLabel(key: string): string {
  return NAMES[key] ?? key.toUpperCase()
}

/**
 * The team's key events, one keyboard: the rows' (a gate-only swap-in attack shows as its swap press) and the swap
 * presses, each for the character it went to.
 */
export function inputMarks(timeline: SimTimeline): InputMark[] {
  const swapRows = new Set(timeline.swaps.map((swap) => `${swap.to}:${swap.row}`))
  const rows = (timeline.inputs ?? []).filter(
    (input) => !(input.state === 'gate' && swapRows.has(`${input.character}:${input.row}`)),
  )
  return [
    ...rows,
    ...timeline.swaps.map((swap) => ({
      key: 'Swap' as const,
      state: 'swap' as const,
      row: swap.row,
      character: swap.to,
      down: swap.at,
      up: null,
      fired: null,
      at: swap.at,
    })),
  ]
}

/** The keys the run used, in keyboard order, then any other key, and NO KEY when a row no key event starts is in it. */
export function inputKeys(timeline: SimTimeline): string[] {
  const used = new Set(inputMarks(timeline).map(keyOf))
  const others = [...used].filter((key) => !KEYS.includes(key) && key !== NO_KEY)
  return [...KEYS.filter((key) => used.has(key)), ...others, ...(used.has(NO_KEY) ? [NO_KEY] : [])]
}
