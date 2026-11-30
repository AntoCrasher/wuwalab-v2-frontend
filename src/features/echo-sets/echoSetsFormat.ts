import type { RosterCharacter } from '@/lib/rosterTypes'

/** v1's standard 5-star characters (wuwalab-backend `Constants/CharacterConstants.php` STANDARD_FIVE_STAR_IDS) */
const STANDARD_FIVE_STAR = [1405, 1301, 1503, 1104, 1203]

export type CharacterGroup = { key: string; label: string; characters: RosterCharacter[] }

const GROUPS: [string, string][] = [
  ['five_star', '5★ Limited'],
  ['standard_five_star', '5★ Standard'],
  ['four_star', '4★'],
  ['rovers', 'Rovers'],
]

/** v1's roster groups (`Service/Character/CharacterGrouping.php`): the Rovers, the standard 5-stars, 5-star, 4-star. */
function groupOf(character: RosterCharacter): string {
  if (character.name.startsWith('Rover')) {
    return 'rovers'
  }
  if (STANDARD_FIVE_STAR.includes(character.id)) {
    return 'standard_five_star'
  }
  return character.rarity >= 5 ? 'five_star' : 'four_star'
}

/** The characters in v1's groups, newest first in each; a group with none is left out. */
export function groupsOf(roster: RosterCharacter[]): CharacterGroup[] {
  const sorted = [...roster].sort((a, b) => b.releaseOrder - a.releaseOrder)
  return GROUPS.map(([key, label]) => ({
    key,
    label,
    characters: sorted.filter((one) => groupOf(one) === key),
  })).filter((group) => group.characters.length > 0)
}
