import { findTerm, type TermList } from '@/lib/terms'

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
  /** the buffs the server gives its holder at each rank (weaponreson Effect, R1 first) */
  rankBuffs: number[][]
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

/** the rarity whose weapons show in their own color; its color admin term colors only its star badge */
const FIVE_STAR = 5

/**
 * The color a page shows a weapon in: a 1★ to 4★ its rarity's (the color admin's Weapon rarity list), a 5★ its own,
 * else `fallback` (its type's).
 */
export function weaponColor(weapon: SimWeapon, fallback: string, lists: TermList[]): string {
  const rarity =
    weapon.rarity < FIVE_STAR ? findTerm(lists, 'weapon_rarity', weapon.rarity)?.color : undefined
  return rarity ?? weapon.color ?? fallback
}
