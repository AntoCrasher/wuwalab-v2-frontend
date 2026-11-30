import { TermBadge } from '@/ui'
import type { SimDamageTypes } from '@/lib/sim/simTypes'
import { damageText, shareText } from './resultFormat'

/** A line's damage split by damage type, each with its share of the line. */
export function ResultTypes({ types, damage }: { types: SimDamageTypes; damage: number }) {
  return (
    <ul className="sim-result-types">
      {types.map((entry) => (
        <li key={entry.type}>
          {entry.type < 0 ? (
            <span className="wl-dim">Untyped</span>
          ) : (
            <TermBadge list="damage_type" id={entry.type} />
          )}
          <span className="sim-result-num">{damageText(entry.damage)}</span>
          <span className="sim-result-share">{damage > 0 ? shareText(entry.damage / damage) : '-'}</span>
        </li>
      ))}
    </ul>
  )
}
