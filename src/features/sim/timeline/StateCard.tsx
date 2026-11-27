import { createPortal } from 'react-dom'
import { forteAt } from '@/lib/sim/simForte'
import type { LaneSlot } from '@/lib/sim/simLayout'
import { SIXTY, type SimTimeline } from '@/lib/sim/simTypes'
import { CharTooltip } from '@/ui'
import { ForteLines } from '../table/ForteCell'
import type { StateHover } from './useStateCard'

type Props = { hover: StateHover; slots: LaneSlot[]; timeline: SimTimeline }

/** v1's page strip, an indicator, not tabs: State only for now (Buffs, Enemy, Stats and Cooldowns come later) */
const PAGES = ['State']

/**
 * v1's Shift snapshot card: the character at the frame under the pointer, its page strip, then the page (State: the
 * forte gauges; Concerto and Energy once the sim totals them), in the page's portal host so the dock does not clip it.
 */
export function StateCard({ hover, slots, timeline }: Props) {
  const slot = slots.find((one) => one?.id === hover.character) ?? null
  if (slot === null) {
    return null
  }
  const gauges = forteAt(timeline, slot.id, slot.forte ?? [], hover.frame)
  const title = `f${Number(hover.frame.toFixed(2))} · ${(hover.frame / SIXTY).toFixed(2)}s`
  return createPortal(
    <CharTooltip
      character={slot}
      title={title}
      className="sim-tt sim-state"
      style={{ left: hover.x + 14, top: hover.y - 12 }}
    >
      <div className="sim-state-pages">
        {PAGES.map((page) => (
          <span key={page} className={page === 'State' ? 'sim-state-page is-active' : 'sim-state-page'}>
            {page}
          </span>
        ))}
      </div>
      <div className="sim-state-divider" />
      <div className="sim-state-head">Forte</div>
      {gauges.length === 0 ? <div className="sim-state-empty">—</div> : <ForteLines gauges={gauges} />}
    </CharTooltip>,
    hover.host,
  )
}
