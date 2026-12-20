/** A buff's name and effect as the buff catalog sets them, by buff id (`/api/buffs/names`). */
export type BuffNames = Record<
  string,
  {
    name: string
    effect: string
    max: number
    source: string | null
    /** `enemy_effect`: a kit's mark on the enemy, its own color; `cooldown`: a buff that only blocks a trigger */
    category?: string | null
    color?: string | null
  }
>

export type BuffRow = {
  id: number
  name: string | null
  effect: string
  source: string | null
  /** v1's label for the id, when a v1 kit named it */
  suggested: string | null
  stackLimit: number
}

export type BuffCharacter = { id: number; name: string; count: number }

/** A weapon the buff catalog can narrow to: its id, name and how many buffs its ranks name */
export type BuffWeapon = { id: number; name: string; count: number }

export type BuffSearch = {
  buffs: BuffRow[]
  characters: BuffCharacter[]
  weapons: BuffWeapon[]
  /** the imported echoes whose kit names buffs */
  echoes: BuffWeapon[]
  sources: string[]
}

export type BuffFacts = {
  id: number
  duration: string
  seconds: number | null
  period: number
  stackingType: number
  stackLimit: number
  defaultStack: number
  attribute: { id: number; name: string | null } | null
  modifier: unknown[]
  effectId: number
  effectParams: unknown[]
  tags: { role: string; tag: string }[]
}

/** What a v1 kit's BuffSet said of the id: literal text, or the code that built it when it was not literal. */
export type BuffSuggestion = {
  label: string | null
  labelCode: string | null
  description: string | null
  descriptionCode: string | null
  category: string | null
  /** v1's BuffScope: Self, Team, Active... */
  scope: string | null
  source: string
  line: number
  condition: string | null
}

export type BuffEntry = {
  name: string
  effect: string
  source: string | null
  notes: string
  /** when it applies, as shown; empty or null: always, or not written */
  condition?: string | null
  category?: string | null
}

/** `description`: the designers' GeDesc as 2.5 shipped it (null for a buff added later) */
export type BuffDetail = {
  facts: BuffFacts
  name: BuffEntry | null
  suggestions: BuffSuggestion[]
  description: string | null
  /** the buff in plain lines, by section (Time, Stacks, Reach, Tags, Modifier, Effect, When) */
  reads: { label: string; lines: string[] }[]
}
