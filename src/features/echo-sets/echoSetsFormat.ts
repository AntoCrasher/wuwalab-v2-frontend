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

/** The Rovers' elements in the order the game gave them: Spectro, Havoc, Aero, Electro. */
const ROVER_ELEMENTS = [5, 6, 4, 3]

/** A Rover's body by its folder (`Nanzhu` the male, `Nvzhu` the female): the two share a name. */
export function roverBody(character: RosterCharacter): 'Male' | 'Female' | null {
  if (!character.name.startsWith('Rover')) {
    return null
  }
  return character.folder.endsWith('Nvzhu') ? 'Female' : 'Male'
}

/** The Rovers as two rows of four: the male of each element in the game's order, then the female of each. */
function rovers(list: RosterCharacter[]): RosterCharacter[] {
  const rank = (one: RosterCharacter) =>
    (roverBody(one) === 'Female' ? 10 : 0) + ROVER_ELEMENTS.indexOf(one.element)
  return [...list].sort((a, b) => rank(a) - rank(b))
}

/** The characters in v1's groups, newest first in each (the Rovers by body and element); an empty group is left out. */
export function groupsOf(roster: RosterCharacter[]): CharacterGroup[] {
  const sorted = [...roster].sort((a, b) => b.releaseOrder - a.releaseOrder)
  return GROUPS.map(([key, label]) => {
    const characters = sorted.filter((one) => groupOf(one) === key)
    return { key, label, characters: key === 'rovers' ? rovers(characters) : characters }
  }).filter((group) => group.characters.length > 0)
}
