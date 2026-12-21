import { mvText } from '@/lib/mvText'
import type { BreakdownPart, BreakdownRow, HitBreakdown } from '@/lib/sim/simBreakdown'
import type { SimHit } from '@/lib/sim/simTypes'
import { tuneBlocks } from './tuneBreakdown'

export type BlockKey =
  'mv' | 'stat' | 'burst' | 'crit' | 'bonus' | 'amplify' | 'res' | 'def' | 'vulnerability' | 'special'

/** `tag`: a bonus's kind, shown at the right in its term's color; `muted`: a base or subtotal row */
/** `buff`: the buff the line is of, none for a part of the stat sheet */
export type Line = { label: string; value: string; tag: string; muted: boolean; buff?: number }
export type Block = { key: BlockKey; label: string; total: string; lines: Line[] }
export type NameOf = (buff: number) => string

const PARTS: Record<string, string> = {
  base: 'Base',
  weapon: 'Weapon',
  percent: 'Panel %',
  flat: 'Panel',
  echoPercent: 'Echoes %',
  echoFlat: 'Echoes',
  level: 'Level',
}

/** a value the engine left out (a damage kind still being built) reads as a dash, never a crash */
const plain = (value: number | null | undefined) =>
  value === null || value === undefined ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: 2 })
const signed = (value: number) => (value >= 0 ? '+' : '') + plain(value)
const share = (value: number) => `${(value * 100).toFixed(1)}%`
const percent = (value: number) => (value >= 0 ? '+' : '') + share(value)
const bucketPercent = (value: number) => `${signed(Number((value * 100).toFixed(2)))}%`
const factor = (value: number) => `×${value.toFixed(3)}`

export function damageText(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : Math.round(value).toLocaleString('en-US')
}

function labelOf(source: number | string, nameOf: NameOf): string {
  return typeof source === 'number' ? nameOf(source) : (PARTS[source] ?? source)
}

function line(label: string, value: string, tag = ''): Line {
  return { label, value, tag, muted: false }
}

/** The line with the buff it is of, when its source is one. */
function of(source: number | string, one: Line): Line {
  return typeof source === 'number' ? { ...one, buff: source } : one
}

function muted(label: string, value: string): Line {
  return { label, value, tag: '', muted: true }
}

const UNIT = muted('Base', '1.000')

/** a multiplier the row's formula adds to: the skill's own percent dim, then each gauge with its count and what it adds */
function mvLines(stat: HitBreakdown['stat']): Line[] {
  const parts = stat.mvParts ?? []
  if (parts.length === 0) {
    return []
  }
  return [
    muted('Skill', mvText(stat.mv)),
    ...parts.map((part) =>
      line(
        `${part.name ?? 'Forte Gauge'} ×${plain(part.count)}`,
        `+${part.percent.toFixed(2)}%`,
        `${plain(part.per)}% each`,
      ),
    ),
  ]
}

/** a stat row's place: the white base, then the percents of it, then the flat parts */
function statRank([source, , tag]: BreakdownRow): number {
  if (source === 'base' || source === 'weapon') {
    return 0
  }
  return tag === '%' ? 1 : 2
}

/** the scaling stat: its white base dim, its percents of that base, its flat parts below them */
function statLines(rows: BreakdownRow[], nameOf: NameOf): Line[] {
  const ordered = rows.toSorted((one, other) => statRank(one) - statRank(other))
  return ordered.map(([source, value, tag]) => {
    const label = labelOf(source, nameOf)
    if (source === 'base' || source === 'weapon') {
      return muted(label, plain(value))
    }
    if (tag === '%') {
      return of(source, line(label, percent(value)))
    }
    return of(source, line(typeof source === 'number' ? `${label} (Flat)` : label, signed(value)))
  })
}

function critPart(part: BreakdownPart, kind: string, nameOf: NameOf): Line[] {
  return part.rows.map(([source, value]) => {
    const label = `${labelOf(source, nameOf)} (${kind})`
    return source === 'base' ? muted(label, share(value)) : of(source, line(label, percent(value)))
  })
}

function critLines(crit: HitBreakdown['crit'], nameOf: NameOf): Line[] {
  return [
    muted('Rate', share(crit.rate.total)),
    muted('DMG', share(crit.damage.total)),
    ...critPart(crit.rate, 'Rate', nameOf),
    ...critPart(crit.damage, 'DMG', nameOf),
  ]
}

/** The order of a block's bonus rows: by what they apply to (their tag: Glacio, Resonance Liberation), then by name. */
function byTagThenName(one: Line, other: Line): number {
  return one.tag.localeCompare(other.tag) || one.label.localeCompare(other.label)
}

function bonusLines(part: BreakdownPart, nameOf: NameOf): Line[] {
  const lines = part.rows.map(([source, value, tag]) =>
    of(source, line(labelOf(source, nameOf), percent(value), tag)),
  )
  return [UNIT, ...lines.toSorted(byTagThenName)]
}

function resLines(part: BreakdownPart, nameOf: NameOf): Line[] {
  return part.rows.map(([source, value, tag]) => {
    const label = labelOf(source, nameOf)
    return source === 'base'
      ? muted(label, percent(value))
      : of(source, line(tag === '' ? label : `${label} (${tag})`, percent(value)))
  })
}

/** Tune Break Boost: 100% and the character's own points as the base, then each buff's points */
function boostLines(rows: BreakdownRow[], nameOf: NameOf): Line[] {
  if (rows.length === 0) {
    return []
  }
  const own = rows.filter(([source]) => typeof source === 'string')
  const base = own.reduce((sum, [, value]) => sum + value, 1)
  const buffs = rows.filter(([source]) => typeof source !== 'string')
  return [
    muted('Base', share(base)),
    ...buffs.map(([source, value]) => of(source, line(labelOf(source, nameOf), percent(value)))),
  ]
}

/** DEF: the enemy's DEF and the attacker's level are plain numbers, as is a flat change; a rate and an ignore are percents */
function defLines(part: BreakdownPart, nameOf: NameOf): Line[] {
  return part.rows.map(([source, value, tag]) => {
    const label = labelOf(source, nameOf)
    if (source === 'base' || source === 'level') {
      return muted(label, plain(value))
    }
    if (tag === '') {
      return of(source, line(label, signed(value)))
    }
    return of(source, line(tag === '%' ? label : `${label} (${tag})`, percent(value)))
  })
}

function bucketLines(part: BreakdownPart, nameOf: NameOf): Line[] {
  return [
    UNIT,
    ...part.rows.map(([source, value, tag]) =>
      of(source, line(`${labelOf(source, nameOf)} (${tag})`, bucketPercent(value))),
    ),
  ]
}

/** A detonation another buff set off: its multiplier, under it that buff and the stacks it had (Seraphic Duet's Trails). */
function burstBlock(status: NonNullable<HitBreakdown['status']>, nameOf: NameOf): Block[] {
  if (typeof status.burst !== 'number' || typeof status.trigger !== 'number') {
    return []
  }
  const stacks = status.triggerStacks ?? 1
  const lines = [muted(nameOf(status.trigger), `${stacks} ${stacks === 1 ? 'stack' : 'stacks'}`)]
  return [{ key: 'burst', label: 'Detonation', total: factor(status.burst / 10000), lines }]
}

/**
 * A status tick's base as its two factors, where another hit has its motion value and its scaling stat: the stack
 * table's value as the motion value, then the level's base damage. One block (their product) from a run that does
 * not send them apart.
 */
function statusBase(status: HitBreakdown['status'], nameOf: NameOf): Block[] {
  const level = muted('Level', String(status?.level ?? 0))
  if (status?.ratio === undefined || status.base === undefined) {
    return [{ key: 'stat', label: 'Status Base', total: damageText(status?.total ?? 0), lines: [level] }]
  }
  const stacks = status.stacks === undefined ? [] : [muted('Stacks', String(status.stacks))]
  return [
    { key: 'mv', label: 'Motion Value', total: mvText(status.ratio / 100), lines: stacks },
    { key: 'stat', label: 'Level Base', total: damageText(status.base), lines: [level] },
    ...burstBlock(status, nameOf),
  ]
}

/** A negative status's tick: its base, then only what sits on the enemy (and the status's own amplify). */
function statusBlocks(breakdown: HitBreakdown, nameOf: NameOf): Block[] {
  const { status, amplify, res, def, vulnerability } = breakdown
  return [
    ...statusBase(status, nameOf),
    {
      key: 'amplify',
      label: 'DMG Amplification',
      total: factor(amplify.total),
      lines: bonusLines(amplify, nameOf),
    },
    { key: 'res', label: 'Enemy Resistance', total: factor(res.total), lines: resLines(res, nameOf) },
    { key: 'def', label: 'Defense', total: factor(def.total), lines: defLines(def, nameOf) },
    {
      key: 'vulnerability',
      label: 'Vulnerability',
      total: factor(vulnerability.total),
      lines: bucketLines(vulnerability, nameOf),
    },
  ]
}

/** The hit's blocks in the formula's order, each with its factor and its rows as text. */
export function blocksOf(breakdown: HitBreakdown, nameOf: NameOf, statName: string): Block[] {
  if (breakdown.status !== undefined) {
    return statusBlocks(breakdown, nameOf)
  }
  if (breakdown.tune !== undefined) {
    return tuneBlocks(breakdown, {
      res: resLines(breakdown.res, nameOf),
      def: defLines(breakdown.def, nameOf),
      boost: boostLines(breakdown.boost?.rows ?? [], nameOf),
      vulnerability: bucketLines(breakdown.vulnerability, nameOf),
    })
  }
  return hitBlocks(breakdown, nameOf, statName)
}

/** An ordinary hit: motion value, scaling stat, crit, bonus, amplification, the enemy's side, and the rare multipliers. */
function hitBlocks(breakdown: HitBreakdown, nameOf: NameOf, statName: string): Block[] {
  const { stat, crit, bonus, amplify, res, def, vulnerability, special } = breakdown
  const blocks: Block[] = [
    {
      key: 'mv',
      label: 'Motion Value',
      total: mvText(stat.mvTotal ?? stat.mv, stat.flat),
      lines: mvLines(stat),
    },
    {
      key: 'stat',
      label: statName,
      total: damageText(stat.total),
      lines: statLines(stat.rows, nameOf),
    },
    { key: 'crit', label: 'Crit Multiplier', total: factor(crit.total), lines: critLines(crit, nameOf) },
    { key: 'bonus', label: 'DMG Bonus', total: factor(bonus.total), lines: bonusLines(bonus, nameOf) },
    {
      key: 'amplify',
      label: 'DMG Amplification',
      total: factor(amplify.total),
      lines: bonusLines(amplify, nameOf),
    },
    { key: 'res', label: 'Enemy Resistance', total: factor(res.total), lines: resLines(res, nameOf) },
    { key: 'def', label: 'Defense', total: factor(def.total), lines: defLines(def, nameOf) },
    {
      key: 'vulnerability',
      label: 'Vulnerability',
      total: factor(vulnerability.total),
      lines: bucketLines(vulnerability, nameOf),
    },
  ]
  return special === undefined
    ? blocks
    : [
        ...blocks,
        {
          key: 'special',
          label: 'Special DMG',
          total: factor(special.total),
          lines: bonusLines(special, nameOf),
        },
      ]
}

export type ResultLine = { label: string; value: string }

/**
 * The hit's damage without a crit, as a crit and averaged by the crit rate, in that order; the headline is the
 * Avg. crit toggle's.
 */
export function resultOf(hit: SimHit, average: boolean): { headline: ResultLine; all: ResultLine[] } {
  const plainHit = { label: 'No crit', value: damageText(hit.dmg?.plain) }
  const crit = { label: 'Crit', value: damageText(hit.dmg?.crit) }
  const mean = { label: 'Average', value: damageText(hit.dmg?.average) }
  return { headline: average ? mean : crit, all: [plainHit, crit, mean] }
}

const hitIds = new WeakMap<SimHit, number>()

/** A number of its own for a hit of the loaded answer: two stacks' ticks on one frame are equal in every field. */
function hitId(hit: SimHit): number {
  const known = hitIds.get(hit)
  if (known !== undefined) {
    return known
  }
  hitIds.set(hit, nextHitId)
  return nextHitId++
}
let nextHitId = 0

/**
 * A DMG cell's key: its row and sub-row; a status's own cell (no row) adds the status and its first hit's own
 * number, so each status cell opens and pins alone.
 */
export function cellKey(hits: SimHit[]): string {
  const first = hits[0]
  if (first === undefined) {
    return ''
  }
  const status = first.status === undefined ? '' : `:status ${first.status} ${hitId(first)}`
  return `${first.row ?? ''}:${first.sub ?? ''}${status}`
}
