/**
 * What a row holds (ability-ids-and-sim-names.md): an ability's id (a character's ability, an echo's skill), Jump, Dash
 * or Dodge; a name in a link or row from before ids.
 */
export type RowAbility = number | string

/** One thing a row can hold: its id, its sim name (what the sim shows) and its full name. */
export type RowName = {
  id: RowAbility
  name: string
  full: string
  /** from the engine's options: the cancel type the row before needs for this one to start there */
  needs?: string | null
  /** the variant a new row of it starts with */
  defaultVariant?: string
  /** its rows always play one of its variants, the default when none is picked */
  variantRequired?: boolean
}

function entryOf(names: readonly RowName[], ability: RowAbility | null): RowName | undefined {
  return ability === null ? undefined : names.find((one) => one.id === ability || one.full === ability)
}

/** the row's sim name; a name from before ids or an id the member does not have: the text, or `fallback` */
export function rowLabel(names: readonly RowName[], ability: RowAbility | null, fallback?: string): string {
  if (ability === null) {
    return ''
  }
  return (
    entryOf(names, ability)?.name ?? fallback ?? (typeof ability === 'string' ? ability : `Skill ${ability}`)
  )
}

const PARTS = /\(([^()]*)\)\s*$/

/** A name's qualifiers: the comma-separated parts of its last parenthesis ("Inferno Mode", "After Skill"). */
function qualifiers(name: string): string[] {
  const inside = PARTS.exec(name)?.[1]
  return inside === undefined ? [] : inside.split(',').map((part) => part.trim())
}

/**
 * What tells the played version from the row's shown name: the qualifiers its full name has and the sim name does
 * not ("Inferno Mode, After Skill" for a row shown as "Basic: Routine Negotiation 3"); '' when they are the same.
 */
export function versionOf(names: RowName[], played: RowAbility | null | undefined): string {
  const entry = played === null || played === undefined ? undefined : entryOf(names, played)
  if (entry === undefined || entry.full === entry.name) {
    return ''
  }
  const shown = qualifiers(entry.name)
  return qualifiers(entry.full)
    .filter((part) => !shown.includes(part))
    .join(', ')
}

/** the row's full name (what the frame data and the engine call it); '' when the member does not have it */
export function rowFull(names: readonly RowName[], ability: RowAbility | null): string {
  return entryOf(names, ability)?.full ?? (typeof ability === 'string' ? ability : '')
}

/** The variant a new row of the ability starts with. */
export function startVariant(names: readonly RowName[], ability: RowAbility | null): string | null {
  return entryOf(names, ability)?.defaultVariant ?? null
}

/** whether the ability's rows can't be without a variant */
export function needsVariant(names: readonly RowName[], ability: RowAbility | null): boolean {
  return entryOf(names, ability)?.variantRequired === true
}

/** The variant a row plays: its own, or the default of an ability that always has one. */
export function variantOf(
  names: readonly RowName[],
  row: { ability: RowAbility | null; variant?: string | null },
): string | null {
  const fallback = needsVariant(names, row.ability) ? startVariant(names, row.ability) : null
  return row.variant ?? fallback
}

/** whether the member has what the row holds */
export function hasRow(names: readonly RowName[], ability: RowAbility | null): boolean {
  return entryOf(names, ability) !== undefined
}

/** The id a row holds for a name from before ids, when the member has one of that full name; else as it is. */
export function rowIdOf(names: readonly RowName[], ability: RowAbility | null): RowAbility | null {
  return entryOf(names, ability)?.id ?? ability
}

/** A link's text of what a row holds: the id, or the keyword (a name from before ids: as it is). */
export function decodeAbility(text: string): RowAbility | null {
  if (text === '') {
    return null
  }
  return /^\d+$/.test(text) ? Number(text) : text
}

/**
 * The labels a row's list shows: its sim names, except where two it offers share one (Phoebe's two Starflashes never
 * meet at one row, but if they did): those show their full names, so they can be told apart.
 */
export function listLabels(shown: readonly RowName[]): Map<RowAbility, string> {
  const counts = new Map<string, number>()
  shown.forEach((one) => counts.set(one.name, (counts.get(one.name) ?? 0) + 1))
  return new Map(shown.map((one) => [one.id, (counts.get(one.name) ?? 0) > 1 ? one.full : one.name]))
}
