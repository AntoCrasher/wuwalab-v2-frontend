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

/** The Rovers in the game's order of their elements. */
function rovers(list: RosterCharacter[]): RosterCharacter[] {
  return [...list].sort((a, b) => ROVER_ELEMENTS.indexOf(a.element) - ROVER_ELEMENTS.indexOf(b.element))
}

/**
 * One tile per place (`RosterCharacter.position`): the two bodies of a Rover share one, so its sets. The tile has the
 * place's id, the male's portrait and name (folder `Nanzhu`), and is implemented when either body is.
 */
export function tilesOf(roster: RosterCharacter[]): RosterCharacter[] {
  const bodies = new Map<number, RosterCharacter[]>()
  roster.forEach((one) => bodies.set(one.position, [...(bodies.get(one.position) ?? []), one]))
  return [...bodies.entries()].map(([position, list]) => {
    const shown =
      list.find((one) => one.folder.endsWith('Nanzhu')) ?? list.find((one) => one.id === position) ?? list[0]!
    return { ...shown, id: position, implemented: list.some((one) => one.implemented) }
  })
}

/** The characters in v1's groups, newest first in each (the Rovers by element); an empty group is left out. */
export function groupsOf(roster: RosterCharacter[]): CharacterGroup[] {
  const sorted = [...roster].sort((a, b) => b.releaseOrder - a.releaseOrder)
  return GROUPS.map(([key, label]) => {
    const characters = sorted.filter((one) => groupOf(one) === key)
    return { key, label, characters: key === 'rovers' ? rovers(characters) : characters }
  }).filter((group) => group.characters.length > 0)
}
