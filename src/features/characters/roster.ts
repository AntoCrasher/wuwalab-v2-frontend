import type { RosterCharacter } from '@/lib/rosterTypes'

/** A roster card: one character, or one Rover element with both its forms (`ids`, the card's own first). */
export type RosterCard = RosterCharacter & { ids: number[] }

export type RosterTab = 'five' | 'standard' | 'four' | 'rovers'

export const TABS: { key: RosterTab; label: string }[] = [
  { key: 'five', label: '5★ Characters' },
  { key: 'standard', label: '5★ Standard' },
  { key: 'four', label: '4★ Characters' },
  { key: 'rovers', label: 'Rovers' },
]

/** The standard banner's 5★s: Lingyang, Encore, Calcharo, Jianxin, Verina. */
const STANDARD = new Set([1104, 1203, 1301, 1405, 1503])

const isRover = (one: RosterCharacter) => one.name.startsWith('Rover')

export function tabOf(card: RosterCharacter): RosterTab {
  if (isRover(card)) {
    return 'rovers'
  }
  if (card.rarity < 5) {
    return 'four'
  }
  return STANDARD.has(card.id) ? 'standard' : 'five'
}

/**
 * Every character as a card, newest first; the two forms of a Rover element are one card, led by the implemented one
 * (else the first).
 */
export function cardsOf(characters: RosterCharacter[]): RosterCard[] {
  const cards: RosterCard[] = []
  for (const one of characters) {
    const same = isRover(one) ? cards.find((card) => card.name === one.name) : undefined
    if (same === undefined) {
      cards.push({ ...one, ids: [one.id] })
      continue
    }
    const lead = one.implemented && !same.implemented
    Object.assign(same, lead ? { ...one, ids: [one.id, ...same.ids] } : { ids: [...same.ids, one.id] })
  }
  return cards
}

export function isTab(value: string | null): value is RosterTab {
  return TABS.some((tab) => tab.key === value)
}
