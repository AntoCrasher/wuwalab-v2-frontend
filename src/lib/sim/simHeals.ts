/** A heal, an HP cost or a shield the run reports (`timeline.heals`, the backend's docs/heals.md): one per target. */
export type HealKind = 'heal' | 'cost' | 'shield'

/**
 * How the amount was worked out: the stat read and its value, the rate (out of 10000) and the flat base at the
 * level; a heal's formula type and healing bonus (the healer's and the target's, out of 10000).
 */
export type HealBreakdown = {
  formulaType?: number
  attribute: number
  stat: number
  rate: number
  base: number
  bonus?: number
  level: number
}

export type SimHeal = {
  kind: HealKind
  /** the server's frame the amount was worked out on */
  frame: number
  /** the client's frame it arrived on: where the timeline shows it */
  seen: number
  /** the healer, or the shield's giver (character id) */
  by: number
  target: number
  /** the heal (the full formula value), the cost, or the shield's value */
  amount: number
  /** the damage row (a heal, a cost) or the shield template */
  id: number
  /** the buff that ran it; null for a bullet's heal */
  buff: number | null
  breakdown: HealBreakdown | null
  /** a shield: the frame its removal reached the client, or the run's end */
  end?: number
}

/** v1's colors.js: HEAL_COLOR, SHIELD_COLOR; an HP cost in the loss red */
export const HEAL_COLORS: Record<HealKind, string> = {
  heal: '#7ee787',
  shield: '#b98cf0',
  cost: '#e8968a',
}

export const HEAL_LABELS: Record<HealKind, string> = { heal: 'Heal', shield: 'Shield', cost: 'HP cost' }
