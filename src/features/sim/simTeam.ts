import type { RowAbility, RowName } from '@/lib/sim/rowNames'
import { DEFAULT_BUILD, type CharacterBuild } from '@/lib/sim/simBuild'
import type { DamageType } from '@/lib/sim/simDamageTypes'
import type { SimEcho } from '@/lib/sim/simEchoes'
import type { SimCharacter, SimGauge, SimMode, SimTree } from '@/lib/sim/simTypes'
import { findTerm, type TermList } from '@/lib/terms'

/**
 * A character a row can be for: its name and color as the rows show them, its icon (the two Rovers share a name and
 * differ by it), element and weapon type, and what its rows can name.
 */
export type Member = {
  id: number
  /** its place (`SimCharacter.position`): the Rover pairs share one */
  position: number
  label: string
  /** its name for tight spaces: the admin's short name, else the full one */
  short: string
  color: string
  icon: string | null
  element: number
  weaponType: number
  /** what its rows can hold, by id, sim name and full name (`RowName`) */
  names: RowName[]
  /** where its main echo's rows go among `names` */
  echoAt: number
  /** the buffs of its second form (`SimCharacter.formBuffs`) */
  formBuffs: number[]
  /** its main echo's Q row when that Q plays beside the skill before it (`SimEcho.beside`: a summon, Hecate), else null */
  summonRow: RowAbility | null
  /** its main echo's Q row when that Q plays on the character itself (an own skill: Thousand-Puppet), else null */
  ownEchoRow: RowAbility | null
  /** the forte gauges its kit uses, named (the Forte column, the timeline's State card) */
  forte: SimGauge[]
  /** its skill tree (the Characters tab) */
  tree: SimTree
  /** the attack types whose DMG bonus its Stats tab shows */
  damageTypes: DamageType[]
  /** its Resonance Modes (two, or none) */
  modes: SimMode[]
  /** the sequence it joins a team at */
  autoSequence: number
  /** its roles, for the Energy Regen its build may wear (`EnergyRole`) */
  support: boolean
  erScaler: boolean
  /** the weapon it holds when none is picked: its signature, else its type's Training weapon */
  defaultWeapon: number
  /** its signature weapon, null when none is set */
  signatureWeapon: number | null
}

/** The member with its main echo's row names at their place among its own (its Q, then the body's later stages). */
export function withEcho(member: Member, echo: SimEcho | undefined): Member {
  if (echo === undefined) {
    return member
  }
  return {
    ...member,
    names: member.names.toSpliced(
      member.echoAt,
      0,
      ...echo.rows.map((name, at) => ({ id: echo.rowIds[at] ?? name, name, full: name })),
    ),
    summonRow: echo.beside ? (echo.rowIds[0] ?? null) : null,
    ownEchoRow: echo.kind === 'own_skill' && !echo.beside ? (echo.rowIds[0] ?? null) : null,
  }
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
      position: character.position,
      label: character.label,
      short: character.shortName ?? character.label,
      color,
      icon: character.icon,
      element: character.element,
      weaponType: character.weaponType,
      names: character.rows,
      echoAt: character.echoAt,
      formBuffs: character.formBuffs ?? [],
      summonRow: null,
      ownEchoRow: null,
      forte: character.forte,
      tree: character.tree,
      damageTypes: character.damageTypes,
      modes: character.modes ?? [],
      autoSequence: character.autoSequence,
      support: character.support ?? false,
      erScaler: character.erScaler ?? false,
      defaultWeapon: character.defaultWeapon,
      signatureWeapon: character.signatureWeapon,
    }
  })
}

/**
 * The builds a team change starts its new members with: their auto sequence (the Character Editor's; Rover: S6) on
 * the default build, for each one that joins with no build in the link and an auto sequence above S0.
 */
export function joinedBuilds(
  roster: Member[],
  before: (number | null)[],
  after: (number | null)[],
  builds: Map<number, CharacterBuild>,
): Map<number, CharacterBuild> {
  const joined = new Map<number, CharacterBuild>()
  for (const id of after) {
    const member = id === null ? undefined : memberOf(roster, id)
    if (
      member !== undefined &&
      !before.includes(member.id) &&
      !builds.has(member.id) &&
      member.autoSequence > 0
    ) {
      joined.set(member.id, { ...DEFAULT_BUILD, sequence: member.autoSequence })
    }
  }
  return joined
}

export function memberOf(team: Member[], id: number): Member | undefined {
  return team.find((member) => member.id === id)
}
