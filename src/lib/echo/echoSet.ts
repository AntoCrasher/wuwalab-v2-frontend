import type { EchoOptions } from './echoOptions'

/** A substat: its kind by the game's stat id and its tier counted from 0. */
export type EchoSubstat = [stat: number, tier: number]

/**
 * One of a character's five echoes (echo-builds.md 6): its cost (4, 3, 1), its sonata, its main stat by the game's id
 * and five substats (null: an empty one). Only 5-star level 25 echoes. The main echo is the build's own `echo`, worn in
 * the first slot.
 */
export type EchoSlot = { cost: number; sonata: number; main: number; substats: (EchoSubstat | null)[] }

/** A character's five echoes; null: an empty slot */
export type EchoSet = (EchoSlot | null)[]

export const SLOTS = 5
export const COSTS = [4, 3, 1] as const
export const MAX_COST = 12
/** EAttributeType EnergyEfficiency: an Energy Regen line changes the run (every Energy gain), the rest only damage */
const ENERGY_REGEN = 11

export const EMPTY_SET: EchoSet = [null, null, null, null, null]

export function costOf(set: EchoSet): number {
  return set.reduce((sum, slot) => sum + (slot?.cost ?? 0), 0)
}

/** how many slots of a sonata at a cost the set holds, this slot left out */
function slotsOf(set: EchoSet, sonata: number, cost: number, except: number): number {
  return set.filter((slot, index) => index !== except && slot?.sonata === sonata && slot.cost === cost).length
}

/** whether one more slot of the sonata at the cost fits: only one of each echo counts toward a set (v1 SonataCapacity) */
export function hasRoom(
  set: EchoSet,
  options: EchoOptions,
  sonata: number,
  cost: number,
  slot: number,
): boolean {
  const echoes = options.sonatas.find((one) => one.id === sonata)?.echoes[String(cost)] ?? []
  return slotsOf(set, sonata, cost, slot) < echoes.length
}

/** A new echo at a cost: the set's most worn sonata that has room (else the first that does), the cost's first main stat. */
export function newSlot(set: EchoSet, options: EchoOptions, cost: number, slot: number): EchoSlot {
  const worn = set.flatMap((one) => (one === null ? [] : [one.sonata]))
  const byUse = [...new Set(worn)].sort(
    (a, b) => worn.filter((id) => id === b).length - worn.filter((id) => id === a).length,
  )
  const sonata =
    [...byUse, ...options.sonatas.map((one) => one.id)].find((id) => hasRoom(set, options, id, cost, slot)) ??
    options.sonatas[0]?.id ??
    0
  const main = options.mainStats.find((one) => one.cost === cost)?.stat ?? 0
  return { cost, sonata, main, substats: [null, null, null, null, null] }
}

/**
 * What is wrong with the set, as the server's `EchoSetCheck` says it: costs summing to at most 12, a sonata's slots
 * at one cost no more than its echoes at that cost, a main stat the cost offers, no substat twice, a tier the kind has.
 */
export function problems(set: EchoSet, options: EchoOptions): string[] {
  const out: string[] = []
  const cost = costOf(set)
  if (cost > MAX_COST) {
    out.push(`The echoes cost ${cost}, more than 12`)
  }
  set.forEach((slot, index) => {
    if (slot === null) {
      return
    }
    const sonata = options.sonatas.find((one) => one.id === slot.sonata)
    if (sonata === undefined) {
      out.push(`Echo ${index + 1} has no sonata ${slot.sonata}`)
    } else if (slotsOf(set, slot.sonata, slot.cost, -1) > (sonata.echoes[String(slot.cost)] ?? []).length) {
      out.push(`${sonata.name} has too few different ${slot.cost}-cost echoes`)
    }
    if (!options.mainStats.some((one) => one.cost === slot.cost && one.stat === slot.main)) {
      out.push(`Echo ${index + 1}: a ${slot.cost}-cost echo has no main stat ${slot.main}`)
    }
    const kinds = slot.substats.flatMap((one) => (one === null ? [] : [one[0]]))
    if (new Set(kinds).size !== kinds.length) {
      out.push(`Echo ${index + 1} has a substat twice`)
    }
    for (const [stat, tier] of slot.substats.filter((one): one is EchoSubstat => one !== null)) {
      const option = options.substats.find((one) => one.stat === stat)
      if (option === undefined || tier < 0 || tier >= option.tiers.length) {
        out.push(`Echo ${index + 1}: no such substat roll`)
      }
    }
  })
  return [...new Set(out)]
}

/**
 * The set with a main echo in its first slot (the server's rule: the main echo at that slot's cost and in its sonata):
 * the slot takes the echo's cost (its main stat the cost's first when the old one is not offered) and keeps its sonata
 * if the echo has it, else the echo's first.
 */
export function fitMain(
  set: EchoSet | null,
  echo: { cost: number; sonatas: number[] } | undefined,
  options: EchoOptions,
): EchoSet | null {
  if (echo === undefined) {
    return set
  }
  const current = set ?? [null, null, null, null, null]
  const first = current[0] ?? newSlot(current, options, echo.cost, 0)
  const offered = options.mainStats.some((one) => one.cost === echo.cost && one.stat === first.main)
  const main = offered
    ? first.main
    : (options.mainStats.find((one) => one.cost === echo.cost)?.stat ?? first.main)
  const sonata = echo.sonatas.includes(first.sonata) ? first.sonata : (echo.sonatas[0] ?? first.sonata)
  return [{ ...first, cost: echo.cost, main, sonata }, ...current.slice(1)]
}

/** What of the set changes a run (the server's `EchoSlot::runPart`): each slot's sonata, its Energy Regen lines. */
export function runPartOf(set: EchoSet): string {
  return set
    .map((slot) =>
      slot === null
        ? ''
        : [
            slot.sonata,
            slot.main === ENERGY_REGEN ? ENERGY_REGEN : 0,
            ...slot.substats.filter((one) => one?.[0] === ENERGY_REGEN).map((one) => one?.[1]),
          ].join('.'),
    )
    .join('/')
}

/** The link's form of a set: slots `;`, a slot `cost.sonata.main.substats`, substats `,`, a substat `stat_tier`. */
export function encodeEchoSet(set: EchoSet): string {
  return set
    .map((slot) =>
      slot === null
        ? ''
        : `${slot.cost}.${slot.sonata}.${slot.main}.${slot.substats.map((one) => (one === null ? '' : `${one[0]}_${one[1]}`)).join(',')}`,
    )
    .join(';')
}

export function decodeEchoSet(text: string): EchoSet | null {
  if (text === '') {
    return null
  }
  const slots = text.split(';').map((part): EchoSlot | null => {
    const [cost, sonata, main, subs = ''] = part.split('.')
    if (cost === undefined || sonata === undefined || main === undefined || !(Number(cost) > 0)) {
      return null
    }
    const substats = subs.split(',').map((one): EchoSubstat | null => {
      const [stat, tier] = one.split('_').map(Number)
      return stat === undefined || tier === undefined || Number.isNaN(stat) || Number.isNaN(tier)
        ? null
        : [stat, tier]
    })
    return { cost: Number(cost), sonata: Number(sonata), main: Number(main), substats: padded(substats) }
  })
  return padded(slots)
}

function padded<T>(list: (T | null)[]): (T | null)[] {
  return Array.from({ length: SLOTS }, (_, index) => list[index] ?? null)
}
