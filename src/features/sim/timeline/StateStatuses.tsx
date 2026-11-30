import { NO_STATUSES, statusColor, statusName, statusesAt } from '@/lib/sim/simStatuses'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { frameText } from './cardFormat'
import './statusCard.css'

/**
 * The Enemy tab's negative statuses at the frame: each one up, in its color, with its stacks of the limit then and
 * the frames to its next tick (a time stop holding its timer says so); a dash with none up, as the buffs do.
 */
export function StateStatuses({ timeline, frame }: { timeline: SimTimeline; frame: number }) {
  const statuses = timeline.statuses ?? NO_STATUSES
  const up = statusesAt(statuses, frame)
  return (
    <>
      <div className="sim-state-head">Negative statuses</div>
      {up.length === 0 && <div className="sim-state-empty">—</div>}
      {up.map((one) => (
        <div key={one.status} className="sim-status-row">
          <span className="sim-status-name" style={{ color: statusColor(statuses, one.status) }}>
            {statusName(statuses, one.status)}
          </span>
          <span className="sim-status-stacks">
            {one.stacks} / {one.limit}
          </span>
          <span className="sim-status-next">
            {one.paused ? 'paused' : one.next === null ? 'no tick ahead' : `tick in ${frameText(one.next)}`}
          </span>
        </div>
      ))}
    </>
  )
}
