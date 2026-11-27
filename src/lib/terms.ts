export type TermListKey =
  | 'element'
  | 'weapon_type'
  | 'damage_type'
  | 'damage_subtype'
  | 'scaling'
  | 'skill_genre'
  | 'buff_source'
  | 'weapon_rarity'

export type Term = { id: number; name: string; color: string; defaultColor: string }

export type TermList = { list: TermListKey; name: string; terms: Term[] }

export function findTerm(lists: TermList[], list: TermListKey, id: number): Term | null {
  return lists.find((group) => group.list === list)?.terms.find((term) => term.id === id) ?? null
}

/** A term by its name: a buff's source (Kit, Sequence, ...) is stored by name, its color list by number. */
export function termNamed(lists: TermList[], list: TermListKey, name: string): Term | null {
  return lists.find((group) => group.list === list)?.terms.find((term) => term.name === name) ?? null
}

export function tone(color: string): { color: string; backgroundColor: string } {
  return { color, backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` }
}
