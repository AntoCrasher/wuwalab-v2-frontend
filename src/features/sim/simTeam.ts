import type { SimCharacter, SimGauge, SimTree } from '@/lib/sim/simTypes'
import { findTerm, type TermList } from '@/lib/terms'

/**
 * A character a row can be for: its name and color as the rows show them, its icon (the two Rovers share a name and
 * differ by it), element and weapon type, and what its rows can name.
 */
export type Member = {
  id: number
  label: string
  color: string
  icon: string | null
  element: number
  weaponType: number
  names: string[]
  /** the forte gauges its kit uses, named (the Forte column, the timeline's State card) */
  forte: SimGauge[]
  /** its skill tree (the Characters tab) */
  tree: SimTree
}

/** The game's formation: three slots. */
export const TEAM_SLOTS = 3

/** Every imported character, as a row and the team picker show them. */
export function rosterOf(characters: SimCharacter[], lists: TermList[]): Member[] {
  return characters.map((character) => {
    const color = character.color ?? findTerm(lists, 'element', character.element)?.color
    if (color === undefined) {
      throw new Error(`element ${character.element} has no color`)
    }
    return {
      id: character.id,
      label: character.label,
      color,
      icon: character.icon,
      element: character.element,
      weaponType: character.weaponType,
      names: character.rows,
      forte: character.forte,
      tree: character.tree,
    }
  })
}

export function memberOf(team: Member[], id: number): Member | undefined {
  return team.find((member) => member.id === id)
}
