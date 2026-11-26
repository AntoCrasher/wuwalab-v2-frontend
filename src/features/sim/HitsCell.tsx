import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { SimHit } from '@/lib/simTypes'
import { findTerm, type Term } from '@/lib/terms'
import { CharTooltip, useTerms } from '@/ui'
import { frames } from './simFormat'
import { useCellCard } from './useCellCard'

type Props = {
  hits: SimHit[]
  start: number | null
  character: { label: string; color: string }
}

function mvText(mv: number | null): string {
  return mv === null ? '—' : `${mv.toFixed(2)}%`
}

function HitLines({
  hits,
  start,
  typeOf,
}: {
  hits: SimHit[]
  start: number | null
  typeOf: (hit: SimHit) => Term | null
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
            <span className="hit-tt-at">{start === null ? '—' : `${frames(hit.at - start)}f`}</span>
          </div>
        )
      })}
    </>
  )
}

/**
 * The row's hit count; hovering lists each hit as v1's damage tooltip does (`_buildHitTooltip`): its damage type, its
 * motion value (the sim has no damage yet) and the frame it landed on after the ability started.
 */
export function HitsCell({ hits, start, character }: Props) {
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
      {hits.length}
      {card.open &&
        createPortal(
          <CharTooltip ref={card.box} character={character} className="hit-tt" style={card.style}>
            <HitLines hits={hits} start={start} typeOf={typeOf} />
          </CharTooltip>,
          document.body,
        )}
    </div>
  )
}
