import type { DamageType } from './sim/simDamageTypes'
import type { GameCharacter, Notify } from './gameTypes'

export const CAST_BY = ['user', 'intro_swap', 'swap_in', 'passive', 'ga'] as const
export type CastBy = (typeof CAST_BY)[number]

export const CAST_BY_LABELS: Record<CastBy, string> = {
  user: 'the user',
  intro_swap: 'an Intro swap',
  swap_in: 'a swap-in',
  passive: 'a passive skill',
  ga: 'another ability',
}

export type AbilitySummary = {
  id: number
  name: string
  genre: number | null
  sortIndex: number
  isDraft: boolean
  castBy: CastBy
  /** its hits show under the row that set it off (a passive's skill, a summon's attacks) */
  subRow: boolean
  /** what the sim shows it as (rows, its list, casts); null: its full name. Two of a character may share one */
  simName: string | null
  steps: number
  hitNotifies: number
  length: number
  firstHit: number | null
  skillId: number | null
  cooldown: number | null
  priority: number | null
  /** the character's swap-in ability that is this attack's swap-in version: the sim lists only this one */
  swapIn: number | null
  /** the hidden ability its own cast begins and plays in the same row; its cooldown and genre are that one's */
  joined?: number | null
}

/** The Character Editor's own fields: the names in four languages (English required) and the color, null until set. */
export type AdminCharacter = GameCharacter & {
  names: Record<Language, string>
  color: string | null
  /** the SpecialEnergy gauges (1-5) the kit uses: the frame data's forte columns */
  forteSlots: number[]
  /** each used gauge's name by its number (Phoebe: Prayer, Divine Voice) */
  forteNames: Record<string, string>
  /** the fight buffs the server gives it from the start; the base character's (0) go to every character */
  startBuffs: number[]
  /** by its entity (custom1 ...): the buffs that entity starts with */
  entityStartBuffs: Record<string, number[]>
  /** which fight buffs each inherent skill gives, by the skill's id: the sim leaves them out when it is off */
  inherentBuffs: Record<string, number[]>
  /** its inherent skills, bottom up, as the Characters tab lists them */
  inherents: { skill: number; name: string }[]
  /** the attack types whose DMG bonus the sim's Stats tab shows */
  damageTypes: DamageType[]
  /** the sequence it joins a sim team at (Rover: 6) */
  autoSequence: number
  /** the buffs of its second form (rows cast under one are darkened in the sim) */
  formBuffs?: number[]
  /** its signature weapon, which it holds in the sim unless another is picked; null: its type's Training weapon */
  signatureWeapon: number | null
  /** its name for tight spaces ("Rover: S"); none: the full name */
  shortName?: string | null
  abilities: AbilitySummary[]
}

export type BulletNode = {
  id: number
  missing: boolean
  name?: string
  collisionDelay?: number
  hitInterval?: number
  hitsPerTarget?: number
  totalHits?: number
  damages: { id: number; rateLv: number[] }[]
  children: { delay: number; count: number; trigger: number; bullet: BulletNode }[]
}

export type PathNotify = Notify & { at: number; bullets: BulletNode[] }

export type PathStep = {
  position: number
  skillId: number
  skillName: string | null
  montageKey: string | null
  montageName: string | null
  montageLength: number | null
  leaveKind: string
  leaveNotify: number | null
  leaveTime: number | null
  nextStart: number
  from: number
  until: number
  base: number
  notifies: PathNotify[]
}

export const LANGUAGES = ['en', 'jp', 'cn', 'kr'] as const
export type Language = (typeof LANGUAGES)[number]

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  jp: 'Japanese',
  cn: 'Chinese',
  kr: 'Korean',
}

export type AirSpan = {
  position: number
  fromStep: number
  fromTime: number
  toStep: number | null
  toTime: number | null
  landsInRoll: boolean
  rollFreezeTime: number | null
  jumpSwallowed: number | null
}

export type AbilityDetail = AbilitySummary & {
  names: Record<Language, string>
  path: PathStep[]
  airSpans: AirSpan[]
}
