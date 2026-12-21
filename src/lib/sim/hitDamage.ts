import type { SimHit } from './simTypes'

/**
 * The hit deals damage: a 0% hit is Toughness only, but a fixed-damage row (a companion's 523) has no motion value and
 * is damage all the same.
 */
/** Whose hit it is: the character whose stats dealt it (a response lands on another character's row). */
export function hitOwner(hit: SimHit): number {
  return hit.owner ?? hit.character
}

export function dealsDamage(hit: SimHit): boolean {
  return hit.mv !== 0 || (hit.dmg?.plain ?? 0) > 0
}
