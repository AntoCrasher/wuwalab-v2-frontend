import type { BreakdownPart, BreakdownRow, HitBreakdown } from '@/lib/sim/simBreakdown'
import type { V1Hit } from '@/lib/unmigrated'

type Entry = { label: string; value: number }
type Source = { label?: string; changes?: Record<string, number> }
type Stats = Map<string, Entry[]>

const num = (value: unknown, fallback = 0): number => (typeof value === 'number' ? value : fallback)
const list = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])
const camel = (text: string) => text.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase())

/** the scaling stat's attribute (the `scaling` term) by v1's name */
const SCALING: Record<string, number> = { HP: 2, ATK: 7, DEF: 10 }
const STAT_KEYS: Record<string, string> = { HP: 'hp', ATK: 'attack', DEF: 'defense' }

/** v1's vulnerability kinds as v2's buckets are named */
const BUCKETS: Record<string, string> = {
  reduce: 'DMG Reduce',
  strain: 'Strain',
  total: 'Total DMG',
  unison: 'Unison',
  bite: 'Glacio Bite',
  matrix: 'Matrix',
  trail: 'Trail',
}

/** The hit's buff sources by the stat each changes, one entry a label (v1 sums a label's lines). */
function byStat(hit: V1Hit): Stats {
  const stats = new Map<string, Map<string, number>>()
  for (const source of list<Source>(hit['sources'])) {
    for (const [key, value] of Object.entries(source.changes ?? {})) {
      const sums = stats.get(key) ?? new Map<string, number>()
      const label = source.label ?? '?'
      sums.set(label, (sums.get(label) ?? 0) + value)
      stats.set(key, sums)
    }
  }
  return new Map(
    [...stats].map(([key, sums]) => [key, [...sums].map(([label, value]) => ({ label, value }))]),
  )
}

const rowsOf = (stats: Stats, key: string, tag: string): BreakdownRow[] =>
  (stats.get(key) ?? []).map(({ label, value }) => [label, value, tag])

/** A bonus key's tag as v2 names it: the element or the damage type it is for, none for `.all`. */
function tagOf(key: string): string {
  const sub = key.split('.')[1] ?? 'all'
  if (sub === 'all') {
    return ''
  }
  const words = sub.replace(/([A-Z])/g, ' $1')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** The rows of a bonus kind this hit takes: all, its damage type, its element, its sub types. */
function bonusRows(stats: Stats, kind: string, parts: string[]): BreakdownRow[] {
  return parts.flatMap((part) => rowsOf(stats, `${kind}.${part}`, tagOf(`${kind}.${part}`)))
}

function partsOf(hit: V1Hit): string[] {
  const own = typeof hit['damageType'] === 'string' ? [camel(hit['damageType'])] : []
  const element = typeof hit['hitAttribute'] === 'string' ? [hit['hitAttribute']] : []
  return [...own, ...element, ...list<string>(hit['damageSubTypes']).map(camel)]
}

function resOf(hit: V1Hit, stats: Stats): BreakdownPart {
  const element = String(hit['hitAttribute'] ?? '')
  const base: BreakdownRow[] =
    typeof hit['enemyBaseRes'] === 'number' ? [['base', hit['enemyBaseRes'], '']] : []
  const own = list<{ label: string; amount: number }>(hit['enemyResSources'])
  return {
    total: num(hit['enemyRes'], 1),
    rows: [
      ...base,
      ...own.map((one): BreakdownRow => [one.label, one.amount, '']),
      ...rowsOf(stats, `resistanceShred.${element}`, 'Shred'),
      ...rowsOf(stats, `resistanceIgnore.${element}`, 'Ignore'),
    ],
  }
}

function defOf(hit: V1Hit, stats: Stats): BreakdownPart {
  const bane = num(hit['havocBaneStacks'])
  return {
    total: num(hit['def'], 1),
    rows: [
      ...['defShred', 'defShred1', 'defShred2', 'shredGlobal'].flatMap((key) => rowsOf(stats, key, 'Shred')),
      ...(bane > 0 ? [[`Havoc Bane ×${bane}`, bane * 0.02, 'Shred'] as BreakdownRow] : []),
      ...rowsOf(stats, 'defIgnore', 'Ignore'),
    ],
  }
}

type Bucket = { label?: string; kind: string; bonus: number }

function vulnerabilityOf(hit: V1Hit): BreakdownPart {
  const entries = list<Bucket>(hit['vulnEntries'])
  const rows: BreakdownRow[] =
    entries.length > 0
      ? entries.map((one) => [one.label ?? 'Vulnerability', one.bonus, BUCKETS[one.kind] ?? one.kind])
      : list<{ label: string; value: number }>(hit['vulnSources']).map((one) => [
          one.label,
          one.value - 1,
          'Total DMG',
        ])
  return { total: num(hit['vulnMultiplier'], 1), rows }
}

const NONE: BreakdownPart = { total: 1, rows: [] }

/** What every kind of hit has: the enemy's side, and blocks a status or tune hit leaves empty. */
function shared(hit: V1Hit, stats: Stats): HitBreakdown {
  return {
    stat: { total: null, mv: null, attribute: null, rows: [] },
    crit: { total: 1, rate: { total: 0, rows: [] }, damage: { total: 1, rows: [] } },
    bonus: NONE,
    amplify: NONE,
    res: resOf(hit, stats),
    def: defOf(hit, stats),
    vulnerability: vulnerabilityOf(hit),
  }
}

/** A Negative Status hit: the stack table's value and the level's base, amplified only by its own status. */
function statusOf(hit: V1Hit, stats: Stats): HitBreakdown {
  const base = num(hit['lvlMultiplier'], 3674)
  const mv = num(hit['mv'])
  const keys = list<string>(hit['damageSubTypes']).map(camel)
  return {
    ...shared(hit, stats),
    status: { total: (mv / 100) * base, level: 90, ratio: mv * 100, base },
    amplify: {
      total: num(hit['amplification'], 1),
      rows: bonusRows(stats, 'damageAmplification', keys),
    },
  }
}

function tuneOf(hit: V1Hit, stats: Stats): HitBreakdown {
  const base = num(hit['levelScaling'])
  const offTuneMax = num(hit['offTuneScale']) * 10000
  const rate = num(hit['mv']) / 100
  return {
    ...shared(hit, stats),
    tune: { total: (base * offTuneMax * rate) / 10000, base, baseLevel: 90, offTuneMax, rate },
    boost: { total: num(hit['tbbMultiplier'], 1), points: num(hit['tbb']) },
  }
}

function statOf(hit: V1Hit, stats: Stats): HitBreakdown['stat'] {
  const name = String(hit['statType'] ?? 'ATK')
  const key = STAT_KEYS[name] ?? 'attack'
  const weapon = num(hit['weaponBase'])
  return {
    total: num(hit['relatedProperty']),
    mv: num(hit['mv']),
    attribute: SCALING[name] ?? null,
    rows: [
      ['base', num(hit['charBase']), ''],
      ...(weapon > 0 ? [['weapon', weapon, ''] as BreakdownRow] : []),
      ...rowsOf(stats, `${key}Percents`, '%'),
      ...rowsOf(stats, `${key}Flat`, ''),
    ],
  }
}

/** v1's formula parts of a hit as the blocks v2's Hit details reads, each buff by v1's name for it. */
export function breakdownOf(hit: V1Hit): HitBreakdown {
  const stats = byStat(hit)
  if (hit['tuneBreak'] === true) {
    return tuneOf(hit, stats)
  }
  if (hit['nsDetonation'] === true || hit['statType'] === undefined) {
    return statusOf(hit, stats)
  }
  const parts = partsOf(hit)
  const all = hit['hitAttribute'] === 'physical' ? parts : ['all', ...parts]
  return {
    ...shared(hit, stats),
    stat: statOf(hit, stats),
    crit: {
      total: num(hit['critMultiplier'], 1),
      rate: { total: num(hit['critRate']), rows: rowsOf(stats, 'critRate', '') },
      damage: { total: num(hit['critDamage'], 1), rows: rowsOf(stats, 'critDamage', '') },
    },
    bonus: { total: num(hit['dmgBonus'], 1), rows: bonusRows(stats, 'damageBonuses', all) },
    amplify: {
      total: num(hit['amplification'], 1),
      rows: bonusRows(stats, 'damageAmplification', ['all', ...parts]),
    },
  }
}

/** The hit's damage without a crit, with one, and v1's figure (the crit-rate average). */
export function damageOf(
  hit: V1Hit | undefined,
  damage: number,
): { kind: string; plain: number; crit: number; average: number } {
  const multiplier = num(hit?.['critMultiplier'], 1)
  const plain = multiplier > 0 ? damage / multiplier : damage
  const crits = hit?.['critDamage'] !== undefined
  return { kind: 'hurt', plain, crit: crits ? plain * num(hit?.['critDamage'], 1) : damage, average: damage }
}
