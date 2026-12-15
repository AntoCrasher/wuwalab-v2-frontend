import type { CSSProperties } from 'react'
import { Tooltip } from '@astryxdesign/core/Tooltip'

export type DescriptionRows = {
  /** a row by the number the table shows; null: there is none */
  rowOf: (number: number) => { name: string; color: string } | null
  onPick: (from: number, to: number) => void
}

/** v1's row chip: #12 with its skill, or #12–18 with how many rows; dashed and dead when the rows are not there. */
export function RowLink({ from, to, rows }: { from: number; to: number | null; rows: DescriptionRows }) {
  const first = rows.rowOf(from)
  const label = to === null ? `#${from}` : `#${from}–${to}`
  if (first === null || (to !== null && rows.rowOf(to) === null)) {
    return (
      <Tooltip content={to === null ? `No row ${from}` : `Rows ${from} to ${to} are not all there`}>
        <span className="desc-ref is-missing">
          <span className="desc-ref-num">{label}</span>
        </span>
      </Tooltip>
    )
  }
  return (
    <Tooltip content={to === null ? `Show row ${from}` : `Show rows ${from} to ${to}`}>
      <button
        type="button"
        className={to === null ? 'desc-ref' : 'desc-ref desc-ref--range'}
        style={{ '--char-color': first.color } as CSSProperties}
        onClick={() => rows.onPick(from, to ?? from)}
      >
        <span className="desc-ref-num">{label}</span>
        <span className="desc-ref-name">{to === null ? first.name : `${to - from + 1} rows`}</span>
      </button>
    </Tooltip>
  )
}
