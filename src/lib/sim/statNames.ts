/** the game's percentages are out of 10000 */
const PERCENT = 100

/** a stat line's attribute past this is a ratio of the base of attribute (id - RATIO) */
export const RATIO = 10000

/** EAttributeType ids a weapon line or a passive stat names, as the game's pages name them */
export const STAT_NAMES: Record<number, string> = {
  2: 'HP',
  7: 'ATK',
  10: 'DEF',
  8: 'Crit Rate',
  9: 'Crit DMG',
  11: 'Energy Regen',
  10002: 'HP%',
  10007: 'ATK%',
  10010: 'DEF%',
  15: 'DMG Bonus',
  17: 'Basic Attack DMG Bonus',
  18: 'Heavy Attack DMG Bonus',
  14: 'Resonance Skill DMG Bonus',
  19: 'Resonance Liberation DMG Bonus',
  20: 'Intro Skill DMG Bonus',
  21: 'Physical DMG Bonus',
  22: 'Glacio DMG Bonus',
  23: 'Fusion DMG Bonus',
  24: 'Electro DMG Bonus',
  25: 'Aero DMG Bonus',
  26: 'Spectro DMG Bonus',
  27: 'Havoc DMG Bonus',
  35: 'Healing Bonus',
}

/** the stats that are plain numbers; every other is a share out of 10000 */
const WHOLE = [2, 7, 10]

/** A stat line as a page shows it: its name and value (a number as the game data has it, 587.5 unrounded; a percent with one decimal). */
export function statLine(attribute: number, value: number): [string, string] {
  const name = STAT_NAMES[attribute] ?? `Attribute ${attribute}`
  return WHOLE.includes(attribute)
    ? [name, String(Number(value.toFixed(4)))]
    : [name, `${(Math.floor(value) / PERCENT).toFixed(1)}%`]
}
