import type { EchoOptions } from './echoOptions'
import type { EchoSet } from './echoSet'

const ENERGY_REGEN = 11

/** The Energy Regen a set's main stats and substats add (10000 is 100%); a sonata's bonus is not in it. */
export function echoRegen(set: EchoSet, options: EchoOptions): number {
  return set.reduce((sum, slot) => {
    if (slot === null) {
      return sum
    }
    const main = options.mainStats.find((one) => one.cost === slot.cost && one.stat === slot.main)
    const mainRegen = main?.main.attribute === ENERGY_REGEN ? main.main.value : 0
    const rolls = slot.substats.map((one) => {
      const option = one === null ? undefined : options.substats.find((kind) => kind.stat === one[0])
      return one !== null && option?.attribute === ENERGY_REGEN ? (option.tiers[one[1]] ?? 0) : 0
    })
    return sum + mainRegen + rolls.reduce((total, value) => total + value, 0)
  }, 0)
}
