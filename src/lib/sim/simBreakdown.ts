/**
 * A hit's damage block by block (the backend's `HitBreakdown`). A row is its source (a buff id, or a part of the stat
 * sheet: base, weapon, percent, flat, level), its value (a fraction, or a plain number where the block is flat) and
 * its tag (a bonus's kind, `Ignore`, `%`, a Vulnerability row's bucket).
 */
export type BreakdownRow = [source: number | string, value: number, tag: string]

export type BreakdownPart = { total: number; rows: BreakdownRow[] }

export type HitBreakdown = {
  /** `attribute`: the scaling stat's (the `scaling` term: 2 HP, 7 ATK, 10 DEF) */
  /** `flat`: the flat amount a flat-formula row adds beside stat x mv */
  stat: {
    total: number | null
    mv: number | null
    flat?: number
    attribute: number | null
    rows: BreakdownRow[]
  }
  crit: { total: number; rate: BreakdownPart; damage: BreakdownPart }
  bonus: BreakdownPart
  amplify: BreakdownPart
  res: BreakdownPart
  def: BreakdownPart
  vulnerability: BreakdownPart
  /** only when its factor is not 1 */
  special?: BreakdownPart
}
