import type { SimTimeline } from './simTypes'

/** the game's percentages are out of 10000 */
const PERCENT = 100

/** EAttributeType ids a character's sheet sends that always show (v1's order): HP, ATK, DEF as numbers, then the rates */
const NUMBERS: [number, string][] = [
  [2, 'HP'],
  [7, 'ATK'],
  [10, 'DEF'],
]
const RATES: [number, string][] = [
  [11, 'Energy Regen'],
  [8, 'Crit Rate'],
  [9, 'Crit DMG'],
]

/**
 * The DMG bonuses, shown when not 0: each element's (DamageChangePhys, Element1..6), each attack type's
 * (`Calculation.GetAttackTypeDamageBonus`: Auto, Cast, NormalSkill, Ultra, QTE, Phantom), every hit's, healing.
 */
const BONUSES: [number, string][] = [
  [21, 'Physical DMG Bonus'],
  [22, 'Glacio DMG Bonus'],
  [23, 'Fusion DMG Bonus'],
  [24, 'Electro DMG Bonus'],
  [25, 'Aero DMG Bonus'],
  [26, 'Spectro DMG Bonus'],
  [27, 'Havoc DMG Bonus'],
  [17, 'Basic Attack DMG Bonus'],
  [18, 'Heavy Attack DMG Bonus'],
  [14, 'Resonance Skill DMG Bonus'],
  [19, 'Resonance Liberation DMG Bonus'],
  [20, 'Intro Skill DMG Bonus'],
  [114, 'Echo Skill DMG Bonus'],
  [15, 'DMG Bonus'],
  [35, 'Healing Bonus'],
]

type StatRow = { at: number; attribute: number; value: number }

/** Each attribute's value at the frame: the last change at or before it. */
export function statsAt(rows: StatRow[], frame: number): Map<number, number> {
  const out = new Map<number, number>()
  for (const row of rows) {
    if (row.at <= frame) {
      out.set(row.attribute, row.value)
    }
  }
  return out
}

/** A share out of 10000 as a percent with one decimal, as v1 shows it. */
export function percent(value: number): string {
  return `${(value / PERCENT).toFixed(1)}%`
}

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/**
 * The character's stats at the frame in two groups: HP, ATK, DEF, Energy Regen and Crit; then each DMG bonus that is
 * not 0.
 */
export function characterStatLines(
  timeline: SimTimeline,
  character: number,
  frame: number,
): [string, string][][] {
  const values = statsAt(
    (timeline.stats ?? []).filter((row) => row.character === character),
    frame,
  )
  if (values.size === 0) {
    return []
  }
  const value = (id: number) => values.get(id) ?? 0
  return [
    [
      ...NUMBERS.map(([id, name]): [string, string] => [name, whole.format(value(id))]),
      ...RATES.map(([id, name]): [string, string] => [name, percent(value(id))]),
    ],
    BONUSES.filter(([id]) => value(id) !== 0).map(([id, name]): [string, string] => [
      name,
      percent(value(id)),
    ]),
  ]
}
