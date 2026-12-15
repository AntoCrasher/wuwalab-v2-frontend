import type { ReactNode } from 'react'
import { Button } from '@/ui'
import type { LookupRow } from '../lookupTypes'

/** A dialog's detail line: its label in the left column, the value in mono. */
export function DialogLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="lookup-dialog-line">
      <span className="lookup-dialog-label">{label}</span>
      <span className="lookup-mono">{children}</span>
    </div>
  )
}

/** What went wrong, a line each in red. */
export function Problems({ lines }: { lines: { head: string; text: string }[] }) {
  return (
    <div className="lookup-hit is-wrong">
      {lines.map(({ head, text }, at) => (
        <span key={at}>
          <b className="lookup-hit-wrong">{head}</b> {text}
        </span>
      ))}
    </div>
  )
}

/** A labeled row of buttons, its label in the lines' column. */
export function DialogGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="lookup-dialog-line is-group">
      <span className="lookup-dialog-label">{label}</span>
      <span className="lookup-dialog-buttons">{children}</span>
    </div>
  )
}

/** The rotation's pages: the sim, and what visitors see of a published one. */
export function LookGroup({ row }: { row: LookupRow }) {
  return (
    <DialogGroup label="Look">
      <Button variant="ghost" size="sm" label="Open in sim" href={`/sim/${row.id}`} />
      {row.state !== 'draft' && (
        <Button variant="ghost" size="sm" label="View" href={`/rotation/${row.id}`} />
      )}
    </DialogGroup>
  )
}
