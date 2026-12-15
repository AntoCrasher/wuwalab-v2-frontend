import { authorWords } from '@/lib/authors'
import type { PickerOption } from '@/ui'
import type { SiteCharacter } from '@/lib/siteCharacter'
import type { ListedRow } from '../lookupTypes'

/** The site's characters by id. */
export type Cast = Map<number, SiteCharacter>

export function characterOf(cast: Cast, id: number): SiteCharacter {
  const character = cast.get(id)
  if (character === undefined) {
    throw new Error(`character ${id} is not in /api/characters`)
  }
  return character
}

export const teamOf = (row: ListedRow, cast: Cast): SiteCharacter[] =>
  row.characters.map((id) => characterOf(cast, id))

/** what a search and the Team sort read */
export const teamText = (row: ListedRow, cast: Cast): string =>
  teamOf(row, cast)
    .map((one) => `${one.name} ${one.railName}`)
    .join(' · ')

/** a rotation with no owner: one saved before accounts */
export const ownerText = (row: ListedRow): string => row.owner?.displayName ?? 'System'

export const ownerKey = (row: ListedRow): string => (row.owner === null ? 'system' : String(row.owner.id))

/** Who calced the rows, the busiest first. */
export function ownerCounts(rows: ListedRow[]): PickerOption[] {
  const found = new Map<string, PickerOption>()
  for (const row of rows) {
    const key = ownerKey(row)
    found.set(key, {
      value: key,
      label: ownerText(row),
      count: (found.get(key)?.count ?? 0) + 1,
      keywords: row.owner?.username ? [row.owner.username] : [],
    })
  }
  return [...found.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

/** What a search reads of a row. */
export const searchText = (row: ListedRow, cast: Cast) =>
  [
    `#${row.id}`,
    row.type,
    row.extraInfo,
    authorWords(row.authors),
    teamText(row, cast),
    ownerText(row),
    row.owner?.username,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
