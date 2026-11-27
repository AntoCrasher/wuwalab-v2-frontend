/** The attack types with a DMG bonus (`Calculation.GetAttackTypeDamageBonus`: Auto, Cast, NormalSkill, Ultra, QTE, Phantom). */
export const DAMAGE_TYPES = [
  ['basic', 17, 'Basic Attack'],
  ['heavy', 18, 'Heavy Attack'],
  ['skill', 14, 'Resonance Skill'],
  ['liberation', 19, 'Resonance Liberation'],
  ['intro', 20, 'Intro Skill'],
  ['echo', 114, 'Echo Skill'],
] as const

export type DamageType = (typeof DAMAGE_TYPES)[number][0]
