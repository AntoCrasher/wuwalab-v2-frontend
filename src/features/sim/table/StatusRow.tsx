import type { CSSProperties } from 'react'
import type { SimHit } from '@/lib/sim/simTypes'
import { statusRowTint, statusTint } from '@/lib/sim/statusColors'
import { findTerm } from '@/lib/terms'
import { useBuffNames, useTerms } from '@/ui'
import { HitsCell } from './HitsCell'
import type { RowStatus } from './RowStatuses'

// v2's own words for how a status deals damage (the NS Breakdown tab's), not v1's "Interval Tick"
const SOURCES: Record<string, string> = { tick: 'Tick', detonate: 'Limit reached' }

/**
 * v1's status row (`.rot-ns-row`, RotNsRow): a negative status's damage as a row of the table under the action it
 * landed in: the status's name where a character's is, in its color; what dealt it and from how many stacks where the
 * skill is (several on one frame: one row, `×N`); its damage in the DMG column, which lists the hit and opens its breakdown as any DMG cell does.
 */
export function StatusRow({ lines }: { lines: RowStatus[] }) {
  const { lists } = useTerms()
  const names = useBuffNames()
  const line = lines[0]
  if (line === undefined) {
    return null
  }
  const { event, hit } = line
  const term = findTerm(lists, 'damage_subtype', event.status)
  const name = term?.name ?? `Status ${event.status}`
  // v1's row tint (the darker one of a status acting on its own), and its own color for the cards it opens
  const color = statusRowTint(event.status, term?.color)
  const own = statusTint(event.status, term?.color)
  // the stacks its damage is worked out from (a triggered one: the trigger's), not the enemy's count
  const counts = lines.map((one) =>
    Number(one.hit?.dmg?.triggerStacks ?? one.hit?.stacks ?? one.event.before),
  )
  const [least, most] = [Math.min(...counts), Math.max(...counts)]
  const hits = lines.flatMap((one): SimHit[] => (one.hit === null ? [] : [one.hit]))
  // a detonation another buff set off (effect 121) is named by that buff, as the buff catalog names it
  const trigger = Number(hit?.dmg?.trigger ?? 0)
  const source = names[trigger]?.name ?? SOURCES[event.kind] ?? event.kind
  return (
    <div className="rot-row rot-ns-row" style={{ '--char-color': color } as CSSProperties}>
      <div className="rot-td rot-col-num" />
      <div className="rot-td rot-col-char rot-ns-char">
        <span className="rot-ns-name">{name}</span>
      </div>
      <div className="rot-td rot-col-skill rot-ns-label">
        <span className="rot-ns-src">
          {source}
          {lines.length > 1 ? ` ×${lines.length}` : ''}
        </span>
        <span className="rot-ns-sub">
          [{least === most ? most : `${least}–${most}`} {most === 1 ? 'Stack' : 'Stacks'}]
        </span>
      </div>
      <div className="rot-td rot-col-swap" />
      <div className="rot-td rot-col-cancel" />
      <div className="rot-td rot-col-canceltype" />
      <div className="rot-td rot-col-edit" />
      <div className="rot-td rot-col-time" />
      <div className="rot-td rot-col-length" />
      <HitsCell hits={hits} character={{ label: name, color: own }} name={source} />
      <div className="rot-td rot-col-concerto" />
      <div className="rot-td rot-col-energy" />
      <div className="rot-td rot-col-offtune" />
      <div className="rot-td rot-col-forte" />
      <div className="rot-td rot-col-remove" />
    </div>
  )
}
