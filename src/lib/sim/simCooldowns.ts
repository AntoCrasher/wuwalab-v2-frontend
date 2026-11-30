import { SIXTY, type SimCooldown, type SimTimeline } from './simTypes'

/** A cooldown at a frame: its ability, the charges it has of how many, and the seconds until the next is back. */
export type CooldownAt = { name: string; charges: number; max: number; left: number | null }

/**
 * The ability a group is shown as: the cast that spent it first. A cooldown starts as its skill begins, so that cast
 * starts on the frame of the group's first use (an echo's Q shows as its echo row, whatever skill the body plays).
 */
function nameOf(timeline: SimTimeline, cooldown: SimCooldown): string {
  const used = cooldown.steps.find((step) => step.back.length > 0)?.at
  const casts = timeline.casts.filter((cast) => cast.character === cooldown.character)
  const bySkill = casts.find((cast) => cast.skill !== null && cooldown.skills.includes(cast.skill))
  const byStart = used === undefined ? undefined : casts.find((cast) => Math.abs(cast.start - used) < 1)
  return (bySkill ?? byStart)?.name ?? `Skill ${cooldown.skills[0] ?? cooldown.group}`
}

/** The character's cooldowns at the frame: every group the run uses, those not spent yet at full charges. */
export function cooldownsAt(timeline: SimTimeline, character: number, frame: number): CooldownAt[] {
  return (timeline.cooldowns ?? [])
    .filter(
      (cooldown) => cooldown.character === character && cooldown.steps.some((step) => step.back.length > 0),
    )
    .map((cooldown) => {
      const step = cooldown.steps.findLast((one) => one.at <= frame)
      // the most the run gives it: a step logged before the echo's charge count is set reads 1
      const max = Math.max(1, ...cooldown.steps.map((one) => one.charges))
      const pending = (step?.back ?? []).filter((back) => back > frame)
      return {
        name: nameOf(timeline, cooldown),
        charges: Math.max(0, max - pending.length),
        max,
        left: pending.length === 0 ? null : (Math.min(...pending) - frame) / SIXTY,
      }
    })
}

/** A cooldown as the state card's line: its ability with its charges when it has several, and the seconds left. */
export function cooldownLine(cooldown: CooldownAt): [string, string] {
  const name = cooldown.max > 1 ? `${cooldown.name} ${cooldown.charges}/${cooldown.max}` : cooldown.name
  return [name, cooldown.left === null ? '—' : `${cooldown.left.toFixed(1)}s`]
}
