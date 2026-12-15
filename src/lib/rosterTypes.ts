/**
 * A playable character as /api/characters sends it: every one in the game, `implemented` when its kit is imported.
 * Stats at level 90, ascension 6; crit in ten-thousandths, Energy and the special energies in the game's units.
 */
export type RosterCharacter = {
  id: number
  /** its place on the site (roleinfo.SkillId): its own id; the male and female Rover of an element share one */
  position: number
  name: string
  /** the admin's short name for tight places, null: none */
  shortName: string | null
  folder: string
  rarity: number
  /** the role table's Priority: higher is newer */
  releaseOrder: number
  element: number
  weaponType: number
  headIcon: string | null
  hp: number
  atk: number
  defense: number
  critRate: number
  critDamage: number
  energyMax: number
  /** SpecialEnergy1Max .. SpecialEnergy5Max */
  specialEnergyMax: number[]
  /** the admin's character color; null follows the element's */
  color: string | null
  /** the gauges (1-5) the kit uses, set in the admin: the frame data's forte columns */
  forteSlots: number[]
  /** each used gauge's name by its number */
  forteNames: Record<string, string>
  /** the imported body type (FemaleMS ...); null until the character is imported */
  bodyType: string | null
  implemented: boolean
}
