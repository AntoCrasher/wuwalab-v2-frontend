import { useContext, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { SimHit } from '@/lib/sim/simTypes'
import { findTerm, type Term } from '@/lib/terms'
import { CharTooltip, useTerms } from '@/ui'
import { frames } from '../simFormat'
import { AvgCritContext } from './avgCrit'
import { useCellCard } from './useCellCard'

type Props = {
  hits: SimHit[]
  start: number | null
  character: { label: string; color: string }
}

function mvText(mv: number | null): string {
  return mv === null ? '—' : `${mv.toFixed(2)}%`
}

/** the hit's damage, its crit-rate average or as a crit (`AvgCritContext`); null while the engine has none */
function damageOf(hit: SimHit, average: boolean): number | null {
  const value = average ? hit.dmg?.average : hit.dmg?.crit
  return hit.dmg?.kind === 'hurt' && value !== undefined ? value : null
}

function damageText(value: number | null): string {
  return value === null ? '—' : Math.round(value).toLocaleString('en-US')
}

function HitLines({
  hits,
  start,
  typeOf,
  average,
}: {
  hits: SimHit[]
  start: number | null
  typeOf: (hit: SimHit) => Term | null
  average: boolean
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
            className="hit-tt-row"
            style={{ '--et-color': type?.color ?? 'rgba(255,255,255,.2)' } as CSSProperties}
          >
            <span className="hit-tt-num">Hit {index + 1}</span>
            <span className="hit-tt-kind">{shared ? '' : (type?.name ?? '')}</span>
            <span className="hit-tt-mv">{mvText(hit.mv)}</span>
            <span className="hit-tt-dmg">{damageText(damageOf(hit, average))}</span>
            <span className="hit-tt-at">{start === null ? '—' : `${frames(hit.at - start)}f`}</span>
          </div>
        )
      })}
    </>
  )
}

/**
 * v1's DMG column: the row's damage, each hit's average by the crit rate (or as a crit, Avg. crit off), summed; hovering lists each hit as v1's
 * damage tooltip does (`_buildHitTooltip`): its damage type, its motion value, its damage and the frame it landed on
 * after the ability started. A hit of 0% (Toughness only) is left out of both.
 */
export function HitsCell({ hits: all, start, character }: Props) {
  const hits = all.filter((hit) => hit.mv !== 0)
  const average = useContext(AvgCritContext)
  const total = hits.reduce((sum, hit) => sum + (damageOf(hit, average) ?? 0), 0)
  const card = useCellCard(hits.length > 0)
  const { lists } = useTerms()
  const typeOf = (hit: SimHit) => (hit.type === null ? null : findTerm(lists, 'damage_type', hit.type))

  return (
    <div
      ref={card.cell}
      className={hits.length > 0 ? 'rot-td rot-col-hits has-hits' : 'rot-td rot-col-hits'}
      onMouseEnter={card.onMouseEnter}
      onMouseLeave={card.onMouseLeave}
    >
      {hits.length === 0 ? '—' : damageText(total)}
      {card.open &&
        createPortal(
          <CharTooltip ref={card.box} character={character} className="hit-tt" style={card.style}>
            <HitLines hits={hits} start={start} typeOf={typeOf} average={average} />
          </CharTooltip>,
          document.body,
        )}
    </div>
  )
}
