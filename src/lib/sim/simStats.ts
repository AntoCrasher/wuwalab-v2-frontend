import { DAMAGE_TYPES, type DamageType } from './simDamageTypes'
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

/** DamageChangePhys; Element1..6 (EElementType: Glacio, Fusion, Electro, Aero, Spectro, Havoc) follow it */
const ELEMENT_BONUS = 21
const ELEMENTS = ['Physical', 'Glacio', 'Fusion', 'Electro', 'Aero', 'Spectro', 'Havoc']
/** DamageChange: every hit's */
const ALL_BONUS = 15

/** What a character's Stats tab shows of its bonuses: its element's, and its kit's damage types' (Character Editor). */
export type StatKit = { element: number; damageTypes: readonly DamageType[] }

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
 * The character's stats at the frame in two groups: HP, ATK, DEF, Energy Regen and Crit; then its element's DMG bonus
 * and its damage types' (even at 0), and every hit's when not 0. The other elements' are left out: a buff to every
 * element would list all seven.
 */
export function characterStatLines(
  timeline: SimTimeline,
  character: number,
  frame: number,
  kit: StatKit,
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
    [
      [`${ELEMENTS[kit.element] ?? 'Element'} DMG Bonus`, percent(value(ELEMENT_BONUS + kit.element))],
      ...DAMAGE_TYPES.filter(([type]) => kit.damageTypes.includes(type)).map(
        ([, id, name]): [string, string] => [`${name} DMG Bonus`, percent(value(id))],
      ),
      ...(value(ALL_BONUS) === 0 ? [] : [['DMG Bonus', percent(value(ALL_BONUS))] as [string, string]]),
    ],
  ]
}
