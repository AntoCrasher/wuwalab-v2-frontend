import { SIXTY, type CooldownAbility, type SimCooldown, type SimTimeline } from './simTypes'

/** A cooldown at a frame: its ability, the charges it has of how many, and the seconds until the next is back. */
export type CooldownAt = { name: string; charges: number; max: number; left: number | null }

/** A group at the frame: the charges not back yet (the frames they come back on), of how many. */
function groupAt(cooldown: SimCooldown | undefined, most: number, frame: number): Omit<CooldownAt, 'name'> {
  const step = cooldown?.steps.findLast((one) => one.at <= frame)
  // the most the run or the game data gives it: an echo's charge count is set by a buff, after its first log line
  const max = Math.max(most, ...(cooldown?.steps ?? []).map((one) => one.charges))
  const pending = (step?.back ?? []).filter((back) => back > frame)
  return {
    charges: Math.max(0, max - pending.length),
    max,
    left: pending.length === 0 ? null : (Math.min(...pending) - frame) / SIXTY,
  }
}

/**
 * The character's cooldowns at the frame: every ability of its that has one (`cooldownKit`, its main echo's Q among
 * them), used in the run or not. Abilities of one cooldown group read the same: they share their charges and go on
 * cooldown together.
 */
export function cooldownsAt(timeline: SimTimeline, character: number, frame: number): CooldownAt[] {
  const groups = (timeline.cooldowns ?? []).filter((cooldown) => cooldown.character === character)
  const kit: CooldownAbility[] = (timeline.cooldownKit ?? []).filter((one) => one.character === character)
  return kit.map((ability) => ({
    name: ability.name,
    ...groupAt(
      groups.find((cooldown) => cooldown.group === ability.group),
      ability.charges,
      frame,
    ),
  }))
}

/** A cooldown as the state card's line: its ability with its charges when it has several, and the seconds left. */
export function cooldownLine(cooldown: CooldownAt): [string, string] {
  const name = cooldown.max > 1 ? `${cooldown.name} ${cooldown.charges}/${cooldown.max}` : cooldown.name
  return [name, cooldown.left === null ? '—' : `${cooldown.left.toFixed(1)}s`]
}
