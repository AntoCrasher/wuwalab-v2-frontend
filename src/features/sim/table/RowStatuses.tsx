import type { CSSProperties } from 'react'
import { findTerm, tone } from '@/lib/terms'
import type { StatusEvent } from '@/lib/sim/simStatuses'
import { statusTint } from '@/lib/sim/statusColors'
import type { SimHit } from '@/lib/sim/simTypes'
import { Badge, useTerms } from '@/ui'
import { useStatusLogs } from '../statusLogs'
import './rowStatuses.css'

/**
 * A status event of the row as `rowData` hands it: with its damage's hit (a tick, a detonation), the name of the
 * row's cast that caused it, and the character whose order it was (an application, a consume).
 */
export type RowStatus = {
  event: StatusEvent
  hit: SimHit | null
  source: string
  by: { label: string; color: string } | null
}

const DROPS: Record<string, string> = { consume: 'Consumed', expire: 'Expired', cap: 'Removed' }
/** v1's stack log: pips stand in for the count up to this many; past it the numbers say it alone */
const MAX_PIPS = 15

/**
 * v1's pips (nsStackLog.js pipsHtml): one per stack the limit allows, as the line leaves the count: held, newly
 * added (lighter), or gone (dashed).
 */
function Pips({ event }: { event: StatusEvent }) {
  if (event.limit <= 0 || event.limit > MAX_PIPS) {
    return <span className="ns-stk-pips" />
  }
  const added = event.kind === 'apply'
  const top = Math.max(event.before, event.after)
  const state = (index: number) => {
    if (index < event.after) {
      return added && index >= event.before ? 'a' : 'f'
    }
    return index < top ? 'r' : ''
  }
  return (
    <span className="ns-stk-pips" aria-hidden="true">
      {Array.from({ length: event.limit }, (_, index) => (
        <i key={index} className={state(index)} />
      ))}
    </span>
  )
}

/** What changed the stacks: an application's row and character; a loss's reason as the kit's badge in the status's color, then who took them. */
function Via({ line, tint }: { line: RowStatus; tint: string }) {
  const who =
    line.by === null ? null : (
      <span className="ns-stk-by" style={{ color: line.by.color }}>
        {line.by.label}
      </span>
    )
  if (line.event.kind === 'apply') {
    return (
      <span className="ns-stk-via">
        {line.event.wasted === true && <Badge label="At limit" style={tone(tint)} />}
        {line.event.wasted === true && ' '}
        {line.source}
        {who !== null && ' · '}
        {who}
      </span>
    )
  }
  return (
    <span className="ns-stk-via">
      <Badge label={DROPS[line.event.kind] ?? line.event.kind} style={tone(tint)} /> {who}
    </span>
  )
}

/** v1's stack log line (`.ns-stk`): the status over the number and character columns, the change, what made it, the count around it, the pips. */
function StackLine({ line }: { line: RowStatus }) {
  const { lists } = useTerms()
  const { event } = line
  const term = findTerm(lists, 'damage_subtype', event.status)
  const applied = event.kind === 'apply'
  const style = { '--ns': statusTint(event.status, term?.color) } as CSSProperties
  return (
    <div className={applied ? 'ns-stk' : 'ns-stk ns-stk--drop'} style={style}>
      <span className="ns-stk-status">{term?.name ?? `Status ${event.status}`}</span>
      <span className="ns-stk-count">
        {applied ? '+' : '−'}
        {applied ? (event.asked ?? event.count) : event.before - event.after}
      </span>
      <Via line={line} tint={statusTint(event.status, term?.color)} />
      <span className="ns-stk-move">
        {event.before} → {event.after}
      </span>
      <Pips event={event} />
    </div>
  )
}

/**
 * v1's stack log under a rotation row, shown by the NS Breakdown tab's Stack logs: a line for every change to the
 * enemy's stacks the row made (applied, consumed) or saw (expired, removed at the limit). The damage is not here:
 * each tick and detonation is a status row of its own under this one (`StatusRow`).
 */
export function RowStatuses({ lines }: { lines: RowStatus[] }) {
  const logs = useStatusLogs()
  const shown = logs.stacks
    ? lines.filter((line) => line.event.kind !== 'tick' && line.event.kind !== 'detonate')
    : []
  if (shown.length === 0) {
    return null
  }
  return (
    <div className="rot-ns-stack">
      {shown.map((line, index) => (
        <StackLine key={`${line.event.frame} ${line.event.kind} ${index}`} line={line} />
      ))}
    </div>
  )
}
