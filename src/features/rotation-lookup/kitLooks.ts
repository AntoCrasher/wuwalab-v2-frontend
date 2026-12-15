import { gameImage } from '@/lib/echoRosterTypes'
import { weaponColor } from '@/lib/sim/simWeapons'
import { findTerm, type TermList } from '@/lib/terms'
import { characterOf, type Cast } from './shared/cast'
import type { KitLists } from './useKitLists'

/** How a dropdown draws an entry: its image's address and its color, null where it has none. */
export type Look = { icon: string | null; color: string | null }

const NO_LOOK: Look = { icon: null, color: null }

const image = (name: string | null | undefined) => (name ? gameImage(name) : null)

export function characterLook(cast: Cast, id: number): Look {
  const { thumb, color } = characterOf(cast, id)
  return { icon: thumb, color }
}

export function echoLook(lists: KitLists, id: number): Look {
  const echo = lists.echoes.get(id)
  return echo === undefined ? NO_LOOK : { icon: image(echo.headIcon), color: echo.color }
}

export function weaponLook(lists: KitLists, terms: TermList[], id: number): Look {
  const weapon = lists.weapons.get(id)
  if (weapon === undefined) {
    return NO_LOOK
  }
  const type = findTerm(terms, 'weapon_type', weapon.weaponType)?.color ?? 'var(--text)'
  return { icon: image(weapon.icon), color: weaponColor(weapon, type, terms) }
}

export const sonataLook = (lists: KitLists, id: number): Look => ({
  icon: image(lists.sonatas.get(id)?.icon),
  color: null,
})
