/**
 * A weapon as the sim and the weapon admin show it (`/api/engine/weapons`): its stat lines at level 90 (an attribute
 * past 10000 is a ratio of that base, its value in units of 10000), its passive at each rank, and what the admin set:
 * its color, release order and always-on stats (an attribute and the description placeholder that gives its value at
 * each rank).
 */
export type SimWeapon = {
  id: number
  name: string
  weaponType: number
  rarity: number
  icon: string | null
  stats: { attribute: number; value: number }[]
  passiveName: string
  rankTexts: string[]
  /** its passive description's placeholders: each one's values by rank (R1 first) */
  placeholders: string[][]
  /** #rrggbb, set in the weapon admin; null follows its weapon type's color */
  color: string | null
  /** a limited banner's weapon */
  limited: boolean
  /** its place in release order, higher is newer (set in the weapon admin); null: not set */
  sortIndex: number | null
  passiveStats: { attribute: number; placeholder: number }[]
}

/** The weapons a character of this weapon type can hold, best first. */
export function weaponsFor(weapons: SimWeapon[], weaponType: number): SimWeapon[] {
  return weapons.filter((weapon) => weapon.weaponType === weaponType)
}

/** 1★ to 4★ weapons show their rarity's color; a 5★ its own (the admin's, else its type's) */
const RARITY_COLORS: Record<number, string> = { 4: '#eec2ef', 3: '#b4e7f6', 2: '#a8eab7', 1: '#c3c3c3' }

/** The color a page shows a weapon in: its rarity's below 5★, else its own color, else `fallback` (its type's). */
export function weaponColor(weapon: SimWeapon, fallback: string): string {
  return RARITY_COLORS[weapon.rarity] ?? weapon.color ?? fallback
}
