/** A stat line in the engine's terms: an attribute, a share of its base (units out of 10000) or a value. */
export type EchoLineValue = { attribute: number; percent: boolean; value: number }

export type SonataPiece = { pieces: number; text: string; buffs: number[]; props: EchoLineValue[] }

/** A sonata as the editor offers it (`/api/engine/echo-options`): its echoes by cost, whether the engine runs its bonuses. */
export type EchoSonata = {
  id: number
  name: string
  icon: string | null
  pieces: SonataPiece[]
  echoes: Record<string, number[]>
  implemented: boolean
  missing: string[]
}

export type EchoOption = {
  /** what a build names it by: its skill's id, or its monster's when another echo casts the same skill */
  id: number
  /** the imported echo it plays as (`SimEcho.id`) */
  skill: number
  name: string
  cost: number
  sonatas: number[]
  headIcon: string | null
  /** its monster's color (#rrggbb); null: none set */
  color: string | null
}

/** A main stat a cost offers, by the game's id (`stat`), with the cost's fixed second line. */
export type MainStatOption = {
  cost: number
  stat: number
  main: EchoLineValue & { panel: number }
  second: EchoLineValue
}

/** A substat kind by the game's id, its tiers lowest first (the attribute's units). */
export type SubstatOption = {
  key: string
  stat: number
  attribute: number
  percent: boolean
  tiers: number[]
  panel: number[]
}

export type EchoOptions = {
  sonatas: EchoSonata[]
  echoes: EchoOption[]
  mainStats: MainStatOption[]
  substats: SubstatOption[]
}

/** the game's percentages are out of 10000 */
const PERCENT = 100

/** v1's short names on the echo cards, by the game's stat id */
const LABELS: Record<number, string> = {
  2: 'HP',
  7: 'ATK',
  10: 'DEF',
  8: 'Crit. Rate',
  9: 'Crit. DMG',
  11: 'Energy Regen',
  10002: 'HP%',
  10007: 'ATK%',
  10010: 'DEF%',
  14: 'Skill DMG',
  17: 'Basic DMG',
  18: 'Heavy DMG',
  19: 'Liberation DMG',
  22: 'Glacio DMG',
  23: 'Fusion DMG',
  24: 'Electro DMG',
  25: 'Aero DMG',
  26: 'Spectro DMG',
  27: 'Havoc DMG',
  35: 'Healing',
}

export function statLabel(stat: number): string {
  return LABELS[stat] ?? `Stat ${stat}`
}

/** a line's figure as the card shows it: a share or a rate as a percent with one decimal, a value as a whole number */
export function lineText(line: EchoLineValue): string {
  const whole = !line.percent && [2, 7, 10].includes(line.attribute)
  return whole ? String(Math.round(line.value)) : `${(line.value / PERCENT).toFixed(1)}%`
}

/** a substat tier's figure */
export function tierText(option: SubstatOption, tier: number): string {
  const units = option.tiers[tier]
  return units === undefined
    ? '—'
    : lineText({ attribute: option.attribute, percent: option.percent, value: units })
}
