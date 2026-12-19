import type { EchoKind } from './sim/simEchoes'

/** A sonata an echo belongs to; `icon`: the game's texture name, null until it is exported. */
export type RosterSonata = { id: number; name: string; icon: string | null }

/**
 * An echo as the roster page shows it (`/api/echoes`): every one in the game, imported or not. Images are the game's
 * texture names: `headIcon` the small icon, `cardArt` the wide art on its card.
 */
export type RosterEcho = {
  /** what a build names it by: its skill's id, or its monster's when another echo casts the same skill */
  id: number
  /** its phantom skill id: the id its imported echo has everywhere */
  skill: number
  monsterId: number
  name: string
  cost: number
  /** the import's element unless one is set on the echo admin's Elements tab */
  element: number
  /** what the import read from the echo's own damage rows */
  importedElement: number
  kind: EchoKind
  sonatas: RosterSonata[]
  headIcon: string | null
  cardArt: string | null
  /** higher is newer */
  releaseOrder: number
  color: string | null
  implemented: boolean
  /** its skill's text as the game shows it, filled at each rank (rank 1 first); none: not read yet */
  texts: string[]
}

/** A game image by the name the game files give it, as the backend serves it. */
export function gameImage(name: string): string {
  return `/images/game/${name}.webp`
}
