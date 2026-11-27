import { Badge } from '../Badge'
import { tone } from '@/lib/terms'
import { useTerm } from './useTerms'

/** A rarity as v1's RarityBadge: its stars, tinted in the rarity's color from the color admin (`weapon_rarity`). */
export function RarityBadge({ rarity }: { rarity: number }) {
  const term = useTerm('weapon_rarity', rarity)
  const stars = '★'.repeat(rarity)
  return term === null ? <Badge label={stars} /> : <Badge label={stars} style={tone(term.color)} />
}
