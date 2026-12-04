import { useContext } from 'react'
import type { LaneSlot } from '@/lib/sim/simLayout'
import { miscStatuses } from '@/lib/sim/simEnemyEffects'
import { statusColor, statusName, type StatusEvent } from '@/lib/sim/simStatuses'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { CharTooltip, useBuffNames } from '@/ui'
import { damageText } from '../hits/hitBreakdownFormat'
import { AvgCritContext } from '../table/avgCrit'
import { atText, frameText } from './cardFormat'
import { damageOf } from './hitGroups'
import './statusCard.css'

type Props = {
  frame: number
  events: StatusEvent[]
  timeline: SimTimeline
  slots: LaneSlot[]
  x: number
  y: number
}

// v1 colors.js: MISC_COLOR
const MISC = { label: 'MISC', color: '#9875d4' }

const ROUTES: Record<string, string> = {
  hit: 'on the hit',
  answer: 'after the damage answer',
  server: 'by the server',
}
const LOST: Record<string, string> = {
  consume: 'Consumed',
  remove: 'Removed',
  expire: 'Expired',
  cap: 'Cleared at the limit',
  tick: 'Tick',
  detonate: 'Detonation',
}
const TAKEN = ['consume', 'remove', 'expire', 'cap']
// a tick comes before the stack it takes: the damage is dealt from the count before it
const HEADS: [string, (event: StatusEvent) => boolean][] = [
  ['Applied', (event) => event.kind === 'apply'],
  ['Damage', (event) => event.kind === 'tick' || event.kind === 'detonate'],
  ['Taken off', (event) => TAKEN.includes(event.kind)],
]

/** What an event did to the stacks: `+2` (what an application asked for), `-1`, nothing for a tick that took none. */
function change(event: StatusEvent): string {
  if (event.kind === 'apply' && (event.asked ?? 0) > 0) {
    return `+${event.asked}`
  }
  if (event.count === 0) {
    return ''
  }
  return `${event.kind === 'apply' ? '+' : '-'}${event.count}`
}

/** Under an applied line: who ordered it, through which buff, by which route and how long it waited. */
function ApplyNote({ event, slots }: { event: StatusEvent; slots: LaneSlot[] }) {
  const names = useBuffNames()
  const who = slots.find((slot) => slot?.id === event.by)?.label
  const buff = event.buff === null ? null : (names[String(event.buff)]?.name ?? `Buff ${event.buff}`)
  const route = event.route === null ? null : (ROUTES[event.route] ?? event.route)
  const parts = [who, buff, route].filter((part) => part !== undefined && part !== null)
  return (
    <>
      {parts.length > 0 && <div className="status-card-note">{parts.join(' · ')}</div>}
      {event.kind === 'apply' && <Moments event={event} />}
    </>
  )
}

/**
 * An application's three moments: the client orders it (a stack the server adds itself: the hit that set it off), the
 * server has it (its timer starts), the client's own copy
 * of the enemy gains it. Only with a round trip: without one they are the same frame.
 */
function Moments({ event }: { event: StatusEvent }) {
  const ordered = event.ordered ?? null
  const seen = event.seen ?? null
  if (seen === null || seen - (ordered ?? event.frame) < 0.05) {
    return null
  }
  const after = (frame: number) => `+${frameText(frame - (ordered ?? event.frame))}`
  return (
    <div className="status-card-note">
      {ordered === null ? 'server' : `${event.route === 'server' ? 'hit' : 'ordered'} ${frameText(ordered)}`}
      {ordered === null ? ` ${frameText(event.frame)}` : ` · on the server ${after(event.frame)}`}
      {` · on the client ${after(seen)}`}
    </div>
  )
}

function EventLine({
  event,
  timeline,
  slots,
}: {
  event: StatusEvent
  timeline: SimTimeline
  slots: LaneSlot[]
}) {
  const average = useContext(AvgCritContext)
  const statuses = miscStatuses(timeline)
  // an apply's hit is the one that applied the stack: its damage is not the status's, so it is not shown
  const hit = event.hit === null || event.kind === 'apply' ? undefined : timeline.hits[event.hit]
  return (
    <div className="status-card-event">
      <div className="status-card-line">
        <span className="status-card-name" style={{ color: statusColor(statuses, event.status) }}>
          {statusName(statuses, event.status)}
        </span>
        {event.kind !== 'apply' && <span className="status-card-kind">{LOST[event.kind] ?? event.kind}</span>}
        {event.wasted === true && <span className="status-card-kind">At limit</span>}
        <span className={event.kind === 'apply' ? 'status-card-change is-up' : 'status-card-change'}>
          {change(event)}
        </span>
        <span className="status-card-stacks">
          {event.before === event.after
            ? `${event.before} ${event.before === 1 ? 'stack' : 'stacks'}`
            : `${event.before} → ${event.after} / ${event.limit}`}
        </span>
        {hit !== undefined && <span className="status-card-dmg">{damageText(damageOf(hit, average))}</span>}
      </div>
      {(event.kind === 'apply' || event.kind === 'consume') && <ApplyNote event={event} slots={slots} />}
    </div>
  )
}

/**
 * v1's MISC tooltip (timeline_tooltips.js 274-390): one card for the frame under the pointer: what was applied (by
 * whom, through what, by which route), what was taken off, and what ticked or detonated with its damage.
 */
export function StatusCard({ frame, events, timeline, slots, x, y }: Props) {
  return (
    <CharTooltip
      character={MISC}
      title={atText(frame)}
      className="sim-tt status-card"
      style={{ left: x + 14, top: y - 12 }}
    >
      {HEADS.map(([head, of]) => {
        const shown = events.filter(of)
        return shown.length === 0 ? null : (
          <div key={head} className="status-card-group">
            <div className="status-card-head">{head}</div>
            {shown.map((event, index) => (
              <EventLine
                key={`${event.status} ${event.kind} ${index}`}
                event={event}
                timeline={timeline}
                slots={slots}
              />
            ))}
          </div>
        )
      })}
    </CharTooltip>
  )
}
