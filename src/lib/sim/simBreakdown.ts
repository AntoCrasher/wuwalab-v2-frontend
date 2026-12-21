/**
 * A hit's damage block by block (the backend's `HitBreakdown`). A row is its source (a buff id, or a part of the stat
 * sheet: base, weapon, percent, flat, level), its value (a fraction, or a plain number where the block is flat) and
 * its tag (a bonus's kind, `Ignore`, `%`, a Vulnerability row's bucket).
 */
export type BreakdownRow = [source: number | string, value: number, tag: string]

/** `name`: the gauge's, null when the kit names none for that attribute; `per`: percent per point */
export type MvPart = { attribute: number; name: string | null; count: number; per: number; percent: number }

export type BreakdownPart = { total: number; rows: BreakdownRow[] }

export type HitBreakdown = {
  /**
   * a negative status's tick: its base (the stack table's value x the level's base) and the level it was worked out
   * at; such a hit has this block where another has `stat`, `crit` and `bonus` (a status has no owner)
   */
  status?: {
    total: number
    level: number
    /** its motion value: the stack table's value for the stacks it dealt from (22512: 225.12%) */
    ratio?: number
    /** the level's base damage (the game's `abnormaldamageconfig`: 3674 at 90); total = ratio / 10000 x base */
    base?: number
    stacks?: number
    /** a detonation another buff set off: its ratio (38000: x3.8), that buff and its stacks (the Trails it took) */
    burst?: number | null
    trigger?: number | null
    triggerStacks?: number | null
  }
  /**
   * a Tune Break hit (damage type 11): the level's base constant (fitted at `baseLevel`), the enemy's max Off-Tune
   * and the row's rate as a factor (16 = 1600%); such a hit has no `stat`, `crit` or `bonus`, and `boost` is its
   * Tune Break Boost (`points`: the attribute, `total`: the factor, `rows`: the points by source)
   */
  tune?: { total: number; base: number; baseLevel: number; offTuneMax: number | null; rate: number }
  boost?: { total: number; points: number; rows?: BreakdownRow[] }
  /** `attribute`: the scaling stat's (the `scaling` term: 2 HP, 7 ATK, 10 DEF) */
  /** `flat`: the flat amount a flat-formula row adds beside stat x mv */
  stat: {
    total: number | null
    mv: number | null
    flat?: number
    /** what the row's formula adds to `mv`: a counted attribute (a forte gauge) at a percent per point */
    mvParts?: MvPart[]
    /** `mv` and its parts summed */
    mvTotal?: number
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
