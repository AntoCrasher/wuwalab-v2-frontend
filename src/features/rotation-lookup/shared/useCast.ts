import { useMemo } from 'react'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { useSiteCharacters } from '@/ui'
import type { Cast } from './cast'

/** The roster as the page's tables read it: by id. */
export function useCast(roster: RosterCharacter[]): Cast {
  const characters = useSiteCharacters(roster)
  return useMemo(() => new Map(characters.map((one) => [one.id, one])), [characters])
}
