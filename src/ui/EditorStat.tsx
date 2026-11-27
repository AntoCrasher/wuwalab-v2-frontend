import type { ReactNode } from 'react'

/** A fact on an editor card's summary row (`.ce-summary`): its small label over its value. */
export function EditorStat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="ce-stat">
      <span className="ce-label">{label}</span>
      <span className="ce-stat-v">{children}</span>
    </span>
  )
}
