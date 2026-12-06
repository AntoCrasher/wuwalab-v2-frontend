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
