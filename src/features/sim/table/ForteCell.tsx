import { createPortal } from 'react-dom'
import type { GaugeValue } from '@/lib/sim/simForte'
import { CharTooltip } from '@/ui'
import { useCellCard } from './useCellCard'

/** The gauges as v1's ForteTip lists them (`.et-kv`): each name, then its value (— when the run never moved it). */
export function ForteLines({ gauges }: { gauges: GaugeValue[] }) {
  return (
    <>
      {gauges.map((gauge) => (
        <div key={gauge.name} className="sim-kv">
          <span className="sim-kv-label">{gauge.name}</span>
          <span className="sim-kv-value">{gauge.value === null ? '—' : String(gauge.value)}</span>
        </div>
      ))}
    </>
  )
}

type Props = { gauges: GaugeValue[] | null; character: { label: string; color: string } }

/**
 * v1's Forte column: a dot in the character's color on a row of a character whose kit has forte gauges; hovering it
 * shows each gauge at the end of the row's cast, in the same card as the Hits column's.
 */
export function ForteCell({ gauges, character }: Props) {
  const shown = gauges !== null && gauges.length > 0
  const card = useCellCard(shown)
  return (
    <div
      ref={card.cell}
      className="rot-td rot-col-forte"
      onMouseEnter={card.onMouseEnter}
      onMouseLeave={card.onMouseLeave}
    >
      {shown && <span className="rot-forte-dot">●</span>}
      {shown &&
        card.open &&
        createPortal(
          <CharTooltip
            ref={card.box}
            character={character}

            className="hit-tt"
            style={card.style}
          >
            <ForteLines gauges={gauges} />
          </CharTooltip>,
          document.body,
        )}
    </div>
  )
}
