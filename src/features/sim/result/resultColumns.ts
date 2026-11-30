import { findTerm, type TermList } from '@/lib/terms'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimDamageTypes, SimHit, SimResult } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'

/** v1's Misc color: damage no one owns (a negative status's ticks, Tune Break) */
export const MISC_COLOR = '#9875d4'

/**
 * A column of the breakdown: a member, or Misc. `tag`: v1's build chip (S6R1), '' for Misc; `frames`: its time on
 * field, null for Misc; `types`: each damage type's damage. Its figures are as the Avg. crit switch has them.
 */
export type ResultColumn = {
  key: string
  name: string
  tag: string
  color: string
  damage: number
  share: number
  frames: number | null
  types: Map<number, number>
}

/** A damage type's row: its label, and its damage in each member's column, in Misc and in all. */
/** `color`: a negative status's row is named in its status's color */
export type TypeRow = {
  type: number
  label: string
  cells: number[]
  misc: number
  total: number
  color?: string
}

/** the damage type of a negative status's ticks (`DamageRow` type 10) */
export const NEGATIVE_STATUS = 10

/** The run's figures as the Avg. crit switch has them: each hit's crit-rate average, or every hit critting. */
export type ResultTotals = { damage: number; dps: number }

/** the damage row types (`DamageRow`) in v1's row order, with v1's short labels; any other goes after, by its term's name */
const ORDER: readonly (readonly [number, string])[] = [
  [0, 'Basic'],
  [1, 'Heavy'],
  [2, 'Liberation'],
  [4, 'Skill'],
  [5, 'Echo'],
  [6, 'Utility'],
  [3, 'Intro'],
  [7, 'Outro'],
]

export function totalsOf(result: SimResult, average: boolean): ResultTotals {
  const damage = average ? result.totalDamage : result.crit
  const seconds = result.durationFrames / 60
  return { damage, dps: average ? result.dps : seconds > 0 ? damage / seconds : 0 }
}

const typesOf = (types: SimDamageTypes, average: boolean) =>
  new Map(types.map((one) => [one.type, average ? one.damage : one.crit]))

const shareOf = (damage: number, total: number) => (total > 0 ? damage / total : 0)

type Picked = { average: boolean; builds: Map<number, CharacterBuild> }

/** The team's columns in slot order: a member the result has nothing for still gets its (empty) column. */
export function memberColumns(
  result: SimResult,
  team: Member[],
  { average, builds }: Picked,
): ResultColumn[] {
  const total = totalsOf(result, average).damage
  return team.map((member) => {
    const line = result.members.find((one) => one.character === member.id)
    const build = builds.get(member.id)
    const damage = (average ? line?.damage : line?.crit) ?? 0
    return {
      key: String(member.id),
      name: member.label,
      tag: build ? `S${build.sequence}R${build.weapon?.rank ?? 1}` : '',
      color: member.color,
      damage,
      share: shareOf(damage, total),
      frames: line?.fieldFrames ?? 0,
      types: typesOf(line?.types ?? [], average),
    }
  })
}

export function miscColumn(result: SimResult, average: boolean): ResultColumn | null {
  const misc = result.misc
  if (misc === null) return null
  const damage = average ? misc.damage : misc.crit
  return {
    key: 'misc',
    name: 'Misc',
    tag: '',
    color: MISC_COLOR,
    damage,
    share: shareOf(damage, totalsOf(result, average).damage),
    frames: null,
    types: typesOf(misc.types, average),
  }
}

/** One row per damage type anyone dealt, in v1's order. */
export function typeRows(columns: ResultColumn[], misc: ResultColumn | null, lists: TermList[]): TypeRow[] {
  const dealt = new Set([...columns, ...(misc ? [misc] : [])].flatMap((column) => [...column.types.keys()]))
  const known = ORDER.filter(([type]) => dealt.has(type))
  const others = [...dealt].filter((type) => !ORDER.some(([listed]) => listed === type)).sort((a, b) => a - b)
  const labelled = [...known, ...others.map((type) => [type, null] as const)]
  return labelled.map(([type, short]) => {
    const term = short !== null || type < 0 ? null : findTerm(lists, 'damage_type', type)
    const cells = columns.map((column) => column.types.get(type) ?? 0)
    const own = misc?.types.get(type) ?? 0
    return {
      type,
      label: short ?? term?.name ?? 'Untyped',
      cells,
      misc: own,
      total: cells.reduce((sum, value) => sum + value, own),
    }
  })
}

/**
 * The Negative Status row as one row a status (Spectro Frazzle, Aero Erosion, ...), each its ticks' and detonations'
 * damage under Misc: `amount` gives a hit's damage as the page shows it. None when no status dealt damage.
 */
export function statusRows(
  hits: SimHit[],
  amount: (hit: SimHit) => number,
  members: number,
  lists: TermList[],
): TypeRow[] {
  const sums = new Map<number, number>()
  for (const hit of hits) {
    if (hit.status !== undefined) {
      sums.set(hit.status, (sums.get(hit.status) ?? 0) + amount(hit))
    }
  }
  return [...sums].map(([status, damage]) => {
    const term = findTerm(lists, 'damage_subtype', status)
    return {
      type: NEGATIVE_STATUS,
      label: term?.name ?? `Status ${status}`,
      cells: Array.from({ length: members }, () => 0),
      misc: damage,
      total: damage,
      ...(term === null ? {} : { color: term.color }),
    }
  })
}
