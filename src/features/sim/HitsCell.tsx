import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { SimHit } from '@/lib/simTypes'
import { findTerm, type Term } from '@/lib/terms'
import { useTerms } from '@/ui'
import { frames } from './simFormat'

type Props = {
  hits: SimHit[]
  start: number | null
  character: { label: string; color: string }
  skillLevel: number
}

type Place = { top: number; right: number }

/** v1's `_positionEnemyTooltip` for a damage cell: left of the cell, 6px off, centered on it, kept on screen. */
const GAP = 6

function placeOf(cell: HTMLElement, box: HTMLElement): Place {
  const zoom = parseFloat(document.documentElement.style.zoom) || 1
  const rect = cell.getBoundingClientRect()
  const height = box.offsetHeight * zoom
  const centered = rect.top + rect.height / 2 - height / 2
  const top = Math.max(GAP, Math.min(centered, window.innerHeight - height - GAP))
  return { top: top / zoom, right: (window.innerWidth - rect.left + GAP) / zoom }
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
export function HitsCell({ hits, start, character, skillLevel }: Props) {
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState<Place | null>(null)
  const cell = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const { lists } = useTerms()
  const typeOf = (hit: SimHit) => (hit.type === null ? null : findTerm(lists, 'damage_type', hit.type))

  useLayoutEffect(() => {
    setPlace(
      open && cell.current !== null && box.current !== null ? placeOf(cell.current, box.current) : null,
    )
  }, [open])

  return (
    <div
      ref={cell}
      className={hits.length > 0 ? 'rot-td rot-col-hits has-hits' : 'rot-td rot-col-hits'}
      onMouseEnter={() => setOpen(hits.length > 0)}
      onMouseLeave={() => setOpen(false)}
    >
      {hits.length}
      {open &&
        createPortal(
          <div
            ref={box}
            className="hit-tt"
            style={{
              borderColor: `color-mix(in srgb, ${character.color} 40%, transparent)`,
              top: place?.top ?? 0,
              right: place?.right ?? 0,
              visibility: place === null ? 'hidden' : 'visible',
            }}
          >
            <div className="hit-tt-head">
              <span className="hit-tt-char" style={{ color: character.color }}>
                {character.label}
              </span>
              <span className="hit-tt-ability">MV at skill level {skillLevel}</span>
            </div>
            <HitLines hits={hits} start={start} typeOf={typeOf} />
          </div>,
          document.body,
        )}
    </div>
  )
}
