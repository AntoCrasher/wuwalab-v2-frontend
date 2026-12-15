import type { SiteCharacter } from '@/lib/siteCharacter'
import type { LookupRow } from '../lookupTypes'

/** The site's characters by id. */
export type Cast = Map<number, SiteCharacter>

export function characterOf(cast: Cast, id: number): SiteCharacter {
  const character = cast.get(id)
  if (character === undefined) {
    throw new Error(`character ${id} is not in /api/characters`)
  }
  return character
}

export const teamOf = (row: LookupRow, cast: Cast): SiteCharacter[] =>
  row.characters.map((id) => characterOf(cast, id))

/** what a search and the Team sort read */
export const teamText = (row: LookupRow, cast: Cast): string =>
  teamOf(row, cast)
    .map((one) => `${one.name} ${one.railName}`)
    .join(' · ')

/** a rotation with no owner: one saved before accounts */
export const ownerText = (row: LookupRow): string => row.owner?.displayName ?? 'System'

export const ownerKey = (row: LookupRow): string => (row.owner === null ? 'system' : String(row.owner.id))
