import { whole } from '../rotations/rotationFigures'
import type { LookupRow } from '../lookupTypes'
import { framesText, percentText, stampText, toneOf } from './changeFormat'
import { COPY_LABELS, findingsOf, percentOf, type Finding } from './findings'

const STATUS: Record<Finding['status'], string> = {
  changed: 'Changed',
  failed: 'Failed',
  same: 'Same',
  unknown: 'Not checked',
}

const now = ({ status, now: numbers }: Finding) =>
  numbers !== null && status === 'changed' ? whole(numbers.totalDamage) : STATUS[status]

function Change({ stored, now: after, status }: Finding) {
  if (status !== 'changed' || stored === null || after === null) {
    return <span className="wl-dim">—</span>
  }
  const change = after.totalDamage - stored.totalDamage
  return (
    <span className={toneOf(change)}>
      {change === 0 ? '0%' : percentText(percentOf(stored.totalDamage, after.totalDamage))}
    </span>
  )
}

function Frames({ stored, now: after, status }: Finding) {
  const moved =
    status !== 'changed' || stored === null || after === null
      ? ''
      : framesText(after.durationFrames - stored.durationFrames)
  return <span className={moved === '' ? 'wl-dim' : ''}>{moved || '—'}</span>
}

const CELLS = {
  copy: (one: Finding) => <span className="wl-dim">{COPY_LABELS[one.copy]}</span>,
  stored: (one: Finding) => whole(one.stored?.totalDamage),
  now: (one: Finding) => <span className={`is-${one.status}`}>{now(one)}</span>,
  change: (one: Finding) => <Change {...one} />,
  frames: (one: Finding) => <Frames {...one} />,
  checked: (one: Finding) => <span className="wl-dim">{one.at === null ? '—' : stampText(one.at)}</span>,
}

export type FindingCell = keyof typeof CELLS

/** A column's value for each copy the row shows: an edited rotation's published one over its current one. */
export function FindingLines({ row, cell }: { row: LookupRow; cell: FindingCell }) {
  return (
    <span className="outdated-lines">
      {findingsOf(row).map((one) => (
        <span key={one.copy}>{CELLS[cell](one)}</span>
      ))}
    </span>
  )
}
