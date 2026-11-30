import { findTerm } from '@/lib/terms'
import { seenAt, type StatusEvent } from '@/lib/sim/simStatuses'
import { statusTint } from '@/lib/sim/statusColors'
import type { SimHit } from '@/lib/sim/simTypes'
import { useTerms } from '@/ui'
import { useHitDetails } from '../hits/hitDetails'
import { frameText } from '../timeline/cardFormat'
import './rowStatuses.css'

/** A status event of the row with its damage's hit (a tick, a detonation), as `rowData` hands it. */
export type RowStatus = { event: StatusEvent; hit: SimHit | null }

const WORDS: Record<string, string> = {
  apply: 'applied',
  consume: 'consumed',
  expire: 'expired',
  cap: 'cleared at the limit',
  tick: 'tick',
  detonate: 'detonation',
}
const ROUTES: Record<string, string> = {
  hit: 'on the hit',
  answer: 'after the answer',
  server: 'by the server',
}
/** v1's stack log: pips stand in for the count up to this many; past it the numbers say it alone */
const MAX_PIPS = 15

function isDamage(event: StatusEvent): boolean {
  return event.kind === 'tick' || event.kind === 'detonate'
}

/** The count after the event as pips: filled up to it, hollow up to the limit. */
function Pips({ event }: { event: StatusEvent }) {
  if (event.limit > MAX_PIPS) {
    return null
  }
  return (
    <span className="rot-ns-pips" aria-hidden="true">
      {Array.from({ length: event.limit }, (_, index) => (
        <span key={index} className={index < event.after ? 'rot-ns-pip is-on' : 'rot-ns-pip'} />
      ))}
    </span>
  )
}

function Line({ line }: { line: RowStatus }) {
  const { lists } = useTerms()
  const { event } = line
  const term = findTerm(lists, 'damage_subtype', event.status)
  const sign = event.kind === 'apply' ? '+' : '-'
  const route = event.kind === 'apply' && event.route !== null ? ROUTES[event.route] : undefined
  return (
    <div className="rot-ns-line" style={{ color: statusTint(event.status, term?.color) }}>
      <span
        className={`rot-ns-mark rot-ns-mark--${isDamage(event) ? 'damage' : event.kind}`}
        aria-hidden="true"
      />
      <span className="rot-ns-line-name">{term?.name ?? `Status ${event.status}`}</span>
      <span className="rot-ns-word">
        {WORDS[event.kind] ?? event.kind}
        {event.count === 0 ? '' : ` ${sign}${event.count}`}
      </span>
      <Pips event={event} />
      <span className="rot-ns-count">
        {event.after} / {event.limit}
      </span>
      {route !== undefined && <span className="rot-ns-note">{route}</span>}
      <span className="rot-ns-at">{frameText(seenAt(event))}</span>
    </div>
  )
}

/**
 * Inside a rotation row, with Hit details on: a line for every change to the stacks the row made (applied, consumed)
 * or saw (expired, cleared at the limit), with the count it left as pips (v1's stack log). The damage is not here:
 * it is a row of its own under this one.
 */
export function RowStatuses({ lines }: { lines: RowStatus[] }) {
  const details = useHitDetails().on
  if (!details) {
    return null
  }
  return lines
    .filter((line) => !isDamage(line.event))
    .map((line, index) => <Line key={`${line.event.frame} ${line.event.kind} ${index}`} line={line} />)
}
