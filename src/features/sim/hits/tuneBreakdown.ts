import { mvText } from '@/lib/mvText'
import type { HitBreakdown } from '@/lib/sim/simBreakdown'

/** the hit card's line and block (`hitBreakdownFormat`), spelled here so the two files do not import each other */
type Line = { label: string; value: string; tag: string; muted: boolean }
type Block = { key: 'mv' | 'stat' | 'res' | 'def' | 'bonus'; label: string; total: string; lines: Line[] }

const plain = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 })
const factor = (value: number) => `×${value.toFixed(3)}`
const muted = (label: string, value: string): Line => ({ label, value, tag: '', muted: true })

/**
 * A Tune Break hit (damage type 11): no scaling stat, crit or bonus. Its base is the level's constant times the
 * enemy's max Off-Tune, then the rate, DEF, RES and Tune Break Boost; `rows` are the DEF and RES blocks' own lines.
 */
export function tuneBlocks(breakdown: HitBreakdown, rows: { res: Line[]; def: Line[] }): Block[] {
  const { tune, boost, res, def } = breakdown
  if (tune === undefined) {
    return []
  }
  return [
    { key: 'mv', label: 'Motion Value', total: mvText(tune.rate * 100), lines: [] },
    {
      key: 'stat',
      label: 'Off-Tune Base',
      total: plain((tune.base * tune.offTuneMax) / 10000),
      lines: [
        muted(`Level ${tune.baseLevel} base`, plain(tune.base)),
        muted('Enemy max Off-Tune', plain(tune.offTuneMax)),
      ],
    },
    { key: 'res', label: 'Enemy Resistance', total: factor(res.total), lines: rows.res },
    { key: 'def', label: 'Defense', total: factor(def.total), lines: rows.def },
    {
      key: 'bonus',
      label: 'Tune Break Boost',
      total: factor(boost?.total ?? 1),
      lines: [muted('Boost', plain(boost?.points ?? 0))],
    },
  ]
}
