export type BuffHolder = 'character' | 'team' | 'enemy'

/** A buff effect's own cooldown over the run (ExtraEffectCD); `character`: its holder, or who put it on the enemy. */
export type SimEffectCooldown = {
  key: string
  holder: BuffHolder
  character: number
  buff: number
  index: number
  seconds: number
  spans: [number, number][]
  /** the buff catalog's name, set on the page (`namedBuffs`) */
  label?: string
}

/** Each period a held buff ran, in frames; `idle`: the ones whose executions all failed their checks. */
export type SimBuffPeriod = {
  key: string
  holder: BuffHolder
  character: number
  buff: number
  period: number
  ticks: number[]
  idle?: number[]
}

/** A passive's own cooldown over the run (a weapon's, a sonata's, a kit's); `name`: null when nothing names it. */
export type SimPassiveCooldown = {
  key: string
  character: number
  passive: number
  seconds: number
  spans: [number, number][]
  name?: string | null
}

/** A formula buff's value over the run: the frame of a hit it added to, the attacker, the value then. */
export type FormulaValue = [number, number, number]

/** A buff whose value is worked out from another stat; `unit`: all but `flat` are per 10000, shown as a percent. */
export type BuffFormula = { kind: string; unit: 'flat' | 'per10000' | 'rate' }

/** The stacks of another buff a row's effect asks for; `any`: one met requirement is enough. */
export type BuffRequires = {
  any: boolean
  stacks: { buff: number; on: 'holder' | 'target' | 'instigator'; min: number; max: number }[]
  others: number[]
}

/** `/api/engine/evaluate`'s formula values, by list then row key. */
export type FormulaValues = Partial<
  Record<'buffs' | 'teamBuffs' | 'enemyBuffs', Record<string, FormulaValue[]>>
>
