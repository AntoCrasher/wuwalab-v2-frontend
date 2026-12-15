import { useMemo } from 'react'
import { CHARACTER_ART, thumbUrl } from '@/lib/characterArt'
import type { RosterCharacter } from '@/lib/rosterTypes'
import type { SiteCharacter } from '@/lib/siteCharacter'
import { findTerm } from '@/lib/terms'
import { useTerms } from '../terms/useTerms'

/** The roster (`/api/characters`) with each one's color (its own, else its element's) and portrait. */
export function useSiteCharacters(roster: RosterCharacter[]): SiteCharacter[] {
  const { lists } = useTerms()
  return useMemo(
    () =>
      roster.map((character) => {
        const color = character.color ?? findTerm(lists, 'element', character.element)?.color
        if (color === undefined) {
          throw new Error(`element ${character.element} has no color`)
        }
        const head = character.headIcon === null ? null : `/images/game/${character.headIcon}.webp`
        return {
          id: character.id,
          position: character.position,
          name: character.name,
          railName: character.shortName ?? character.name,
          color,
          thumb: thumbUrl(CHARACTER_ART[character.id]) ?? head,
          releaseOrder: character.releaseOrder,
        }
      }),
    [roster, lists],
  )
}
