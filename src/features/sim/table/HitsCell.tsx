import { useContext, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { dealsDamage } from '@/lib/sim/hitDamage'
import type { SimHit } from '@/lib/sim/simTypes'
import { findTerm, type Term } from '@/lib/terms'
import { CharTooltip, useTerms } from '@/ui'
import { damageText } from '../hits/hitBreakdownFormat'
import { HitBreakdownPanel } from '../hits/HitBreakdownPanel'
import { useHitCell } from '../hits/useHitCell'
import { AvgCritContext } from './avgCrit'
import { useCellCard } from './useCellCard'

type Props = {
  hits: SimHit[]
  character: { label: string; color: string }
  /** the row's skill, or the sub-row's name: the breakdown's title */
  name: string
}

/** the hit's damage, its crit-rate average or as a crit (`AvgCritContext`); null while the engine has none */
function damageOf(hit: SimHit, average: boolean): number | null {
  const value = average ? hit.dmg?.average : hit.dmg?.crit
  return hit.dmg?.kind === 'hurt' && value !== undefined ? value : null
}

function HitLines({
  hits,
  typeOf,
  average,
  active,
}: {
  hits: SimHit[]
  typeOf: (hit: SimHit) => Term | null
  average: boolean
  /** the hit whose breakdown is open (Hit details) */
  active: number | null
}) {
  const shared = new Set(hits.map((hit) => hit.type)).size === 1
  const header = shared && hits[0] !== undefined ? typeOf(hits[0]) : null
  return (
    <>
      {header !== null && (
        <div className="hit-tt-type" style={{ '--et-color': header.color } as CSSProperties}>
          {header.name}
        </div>
      )}
      {hits.map((hit, index) => {
        const type = typeOf(hit)
        return (
          <div
            key={`${hit.at} ${hit.bullet} ${index}`}
            className={index === active ? 'hit-tt-row is-active' : 'hit-tt-row'}
            style={{ '--et-color': type?.color ?? 'rgba(255,255,255,.2)' } as CSSProperties}
          >
            <span className="hit-tt-num">Hit {index + 1}</span>
            <span className="hit-tt-kind">{shared ? '' : (type?.name ?? '')}</span>
            <span className="hit-tt-dmg">{damageText(damageOf(hit, average))}</span>
          </div>
        )
      })}
    </>
  )
}

function cellClass(hasHits: boolean, details: boolean, locked: boolean): string {
  const hits = hasHits ? ' has-hits' : ''
  return `rot-td rot-col-hits${hits}${details ? ' has-details' : ''}${locked ? ' is-locked' : ''}`
}

/**
 * v1's DMG column: the row's damage, each hit's average by the crit rate (or as a crit, Avg. crit off), summed; hovering lists each hit as v1's
 * damage tooltip does (`_buildHitTooltip`): its damage type and its damage. A hit of 0% (Toughness only) is left out
 * of both. Under Hit details the cell opens a hit's breakdown as v1 does: its first hit on hover, a click to pin,
 * then the wheel through its hits.
 */
export function HitsCell({ hits: all, character, name }: Props) {
  // a 0% hit is Toughness only; a status's tick and a buff's own fixed damage have no motion value and are damage all the same
  const hits = all.filter((hit) => dealsDamage(hit) || hit.status !== undefined || hit.buff !== undefined)
  const average = useContext(AvgCritContext)
  const total = hits.reduce((sum, hit) => sum + (damageOf(hit, average) ?? 0), 0)
  const cell = useRef<HTMLDivElement>(null)
  const details = useHitCell(hits, cell)
  // a pinned cell keeps its hit list open beside the breakdown (hidden while another cell's card is up)
  const card = useCellCard(hits.length > 0, details.locked, cell)
  const open = details.index === null ? undefined : hits[details.index]
  const { lists } = useTerms()
  const typeOf = (hit: SimHit) => (hit.type === null ? null : findTerm(lists, 'damage_type', hit.type))

  return (
    <div
      ref={cell}
      className={cellClass(hits.length > 0, details.usable, details.locked)}
      onMouseEnter={() => {
        card.onMouseEnter()
        details.onEnter()
      }}
      onMouseLeave={() => {
        card.onMouseLeave()
        details.onLeave()
      }}
      onClick={details.onClick}
    >
      {hits.length === 0 ? '—' : damageText(total)}
      {card.open &&
        createPortal(
          <CharTooltip ref={card.box} character={character} className="hit-tt" style={card.style}>
            <HitLines hits={hits} typeOf={typeOf} average={average} active={details.index} />
          </CharTooltip>,
          document.body,
        )}
      {open !== undefined &&
        details.index !== null &&
        createPortal(
          <HitBreakdownPanel
            hit={open}
            index={details.index}
            count={hits.length}
            character={character}
            name={name}
            locked={details.locked}
            onClose={details.close}
          />,
          document.body,
        )}
    </div>
  )
}
