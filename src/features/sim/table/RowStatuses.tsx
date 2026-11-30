import { useContext } from 'react'
import { findTerm } from '@/lib/terms'
import { seenAt, type StatusEvent } from '@/lib/sim/simStatuses'
import type { SimHit } from '@/lib/sim/simTypes'
import { useTerms } from '@/ui'
import { damageText } from '../hits/hitBreakdownFormat'
import { useHitDetails } from '../hits/hitDetails'
import { damageOf } from '../timeline/hitGroups'
import { frameText } from '../timeline/cardFormat'
import { AvgCritContext } from './avgCrit'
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
  const average = useContext(AvgCritContext)
  const { event, hit } = line
  const term = findTerm(lists, 'damage_subtype', event.status)
  const sign = event.kind === 'apply' ? '+' : '-'
  const route = event.kind === 'apply' && event.route !== null ? ROUTES[event.route] : undefined
  return (
    <div className="rot-ns-row" style={{ color: term?.color }}>
      <span
        className={`rot-ns-mark rot-ns-mark--${isDamage(event) ? 'damage' : event.kind}`}
        aria-hidden="true"
      />
      <span className="rot-ns-name">{term?.name ?? `Status ${event.status}`}</span>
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
      <span className="rot-ns-dmg">{hit === null ? '' : damageText(damageOf(hit, average))}</span>
    </div>
  )
}

/**
 * v1's status rows under a rotation row (`.rot-ns-row`) and its stack log: the ticks and detonations that landed
 * during the row, each with its damage, always; with Hit details on, also every change to the stacks the row made
 * (applied, consumed) or saw (expired, over the limit), with the count it left as pips.
 */
export function RowStatuses({ lines }: { lines: RowStatus[] }) {
  const details = useHitDetails().on
  const shown = details ? lines : lines.filter((line) => isDamage(line.event))
  return shown.map((line, index) => (
    <Line key={`${line.event.frame} ${line.event.kind} ${index}`} line={line} />
  ))
}
