import { activeAt } from './simBuffNames'
import { cooldownLeft } from './simBuffTimes'
import { gameFrame, SIXTY, type CooldownAbility, type SimCooldown, type SimTimeline } from './simTypes'

/** A cooldown at a frame: its ability, the charges it has of how many, and the seconds until the next is back. */
export type CooldownAt = { name: string; charges: number; max: number; left: number | null }

/** A group at the frame: the charges not back yet (the frames they come back on), of how many. */
function groupAt(
  cooldown: SimCooldown | undefined,
  most: number,
  frame: number,
  stops: [number, number][],
): Omit<CooldownAt, 'name'> {
  const step = cooldown?.steps.findLast((one) => one.at <= frame)
  // the most the run or the game data gives it: an echo's charge count is set by a buff, after its first log line
  const max = Math.max(most, ...(cooldown?.steps ?? []).map((one) => one.charges))
  const pending = (step?.back ?? []).filter((back) => back > frame)
  return {
    charges: Math.max(0, max - pending.length),
    max,
    // on the game clock, as the cooldown runs: it holds through a time stop
    left:
      pending.length === 0
        ? null
        : (gameFrame(Math.min(...pending), stops) - gameFrame(frame, stops)) / SIXTY,
  }
}

/**
 * The character's cooldowns at the frame: every ability of its that has one (`cooldownKit`, its main echo's Q among
 * them), used in the run or not. Abilities of one cooldown group read the same: they share their charges and go on
 * cooldown together.
 */
const KINDS = ['Skill', 'Liberation', 'Echo']

/** Skill, Liberation, Echo, then the rest in the kit's own order. */
function kindRank(name: string): number {
  const at = KINDS.findIndex((kind) => name.startsWith(`${kind}:`))
  return at < 0 ? KINDS.length : at
}

export function cooldownsAt(timeline: SimTimeline, character: number, frame: number): CooldownAt[] {
  const groups = (timeline.cooldowns ?? []).filter((cooldown) => cooldown.character === character)
  const kit: CooldownAbility[] = (timeline.cooldownKit ?? []).filter((one) => one.character === character)
  return kit
    .toSorted((a, b) => kindRank(a.name) - kindRank(b.name))
    .map((ability) => ({
      name: ability.name,
      ...groupAt(
        groups.find((cooldown) => cooldown.group === ability.group),
        ability.charges,
        frame,
        timeline.stops,
      ),
    }))
}

const COOLDOWN = 'cooldown'

/** One line per name: the longest wait of the ones sharing it. */
function byName(all: CooldownAt[]): CooldownAt[] {
  const lines = new Map<string, CooldownAt>()
  for (const one of all) {
    const kept = lines.get(one.name)
    if (kept === undefined || (one.left ?? 0) > (kept.left ?? 0)) {
      lines.set(one.name, one)
    }
  }
  return [...lines.values()]
}

/**
 * The character's buff cooldowns at the frame, named ones only: its cooldown buffs (the catalog's `cooldown`
 * category), the effect cooldowns of its buffs and of the ones it put on the enemy or the team, and its passives'.
 */
export function buffCooldownsAt(timeline: SimTimeline, character: number, frame: number): CooldownAt[] {
  const line = (name: string, frames: number | null): CooldownAt => ({
    name,
    charges: frames === null ? 1 : 0,
    max: 1,
    left: frames === null ? null : frames / SIXTY,
  })
  const rows = timeline.buffs.filter((row) => row.character === character && row.category === COOLDOWN)
  const held = activeAt(rows, frame, timeline, 'character')
  const buffs = rows.map((row) =>
    line(row.label.replace(/ \(Cooldown\)$/, ''), held.find((one) => one.name === row.label)?.left ?? null),
  )
  const effects = (timeline.effectCooldowns ?? [])
    .filter((one) => one.label !== undefined && (one.holder === 'team' || one.character === character))
    .map((one) => line(one.label ?? '', cooldownLeft(one, frame, timeline.stops)))
  const passives = (timeline.passiveCooldowns ?? [])
    .filter((one) => one.character === character)
    .flatMap((one) =>
      typeof one.name === 'string' ? [line(one.name, cooldownLeft(one, frame, timeline.stops))] : [],
    )
  const named = (lines: CooldownAt[]) => lines.toSorted((a, b) => a.name.localeCompare(b.name))
  return byName([...named(buffs), ...named(effects), ...named(passives)])
}
