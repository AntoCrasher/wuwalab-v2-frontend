import { mvText } from '@/lib/mvText'
import type { HitBreakdown } from '@/lib/sim/simBreakdown'

/** the hit card's line and block (`hitBreakdownFormat`), spelled here so the two files do not import each other */
type Line = { label: string; value: string; tag: string; muted: boolean }
type Key = 'mv' | 'stat' | 'res' | 'def' | 'bonus' | 'vulnerability'
type Block = { key: Key; label: string; total: string; lines: Line[] }
type Rows = { res: Line[]; def: Line[]; boost: Line[]; vulnerability: Line[] }

/** a value the engine left out (a damage kind still being built) reads as a dash, never a crash */
const plain = (value: number | null | undefined) =>
  value === null || value === undefined ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: 2 })
const factor = (value: number) => `×${value.toFixed(3)}`
const muted = (label: string, value: string): Line => ({ label, value, tag: '', muted: true })

/**
 * A Tune Break or Tune Rupture hit: no scaling stat, crit or bonus. Its base is the level's constant (times the enemy's
 * max Off-Tune for a Tune Break), then the rate, DEF, RES, Tune Break Boost and what multiplies the total (a Trail).
 */
function baseBlock(tune: NonNullable<HitBreakdown['tune']>): Block {
  const level = muted(`Level ${tune.baseLevel} base`, plain(tune.base))
  if (tune.offTuneMax === null) {
    return { key: 'stat', label: 'Tune Rupture Base', total: plain(tune.base), lines: [level] }
  }
  return {
    key: 'stat',
    label: 'Off-Tune Base',
    total: plain((tune.base * tune.offTuneMax) / 10000),
    lines: [level, muted('Enemy max Off-Tune', plain(tune.offTuneMax))],
  }
}

export function tuneBlocks(breakdown: HitBreakdown, rows: Rows): Block[] {
  const { tune, boost, res, def, vulnerability } = breakdown
  if (tune === undefined) {
    return []
  }
  return [
    { key: 'mv', label: 'Motion Value', total: mvText(tune.rate * 100), lines: [] },
    baseBlock(tune),
    { key: 'res', label: 'Enemy Resistance', total: factor(res.total), lines: rows.res },
    { key: 'def', label: 'Defense', total: factor(def.total), lines: rows.def },
    {
      key: 'bonus',
      label: 'Tune Break Boost',
      total: factor(boost?.total ?? 1),
      lines: rows.boost.length > 0 ? rows.boost : [muted('Boost', plain(boost?.points ?? 0))],
    },
    ...(vulnerability.total === 1
      ? []
      : [
          {
            key: 'vulnerability' as const,
            label: 'Vulnerability',
            total: factor(vulnerability.total),
            lines: rows.vulnerability,
          },
        ]),
  ]
}
