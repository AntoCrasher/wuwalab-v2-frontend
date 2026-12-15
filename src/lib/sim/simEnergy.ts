/**
 * A member's Energy against its Liberations on the echoes it wears (the engine's `energy`; 10000 is 100% Energy Regen).
 * `needed`: the Energy Regen to add so every cost is covered (negative: to spare; null: none covers it), set by the
 * cast `deciding` (null: covered with no echo Energy Regen). `buffs`: what brings its teammates' buffs to their caps.
 */
export type SimEnergy = {
  character: number
  needed: number | null
  deciding: number | null
  buffs: number | null
  /** each cast that cost Energy: the gains since the last one before Energy Regen, the flat ones, the Energy Regen they had and its own `needed` */
  casts: { at: number; cost: number; base: number; flat: number; rate: number; needed: number | null }[]
}
