import type { RowData } from './rowData'
import { noteKind } from './rowLook'
import { RowStatuses } from './RowStatuses'

/** Under the row: its errors (red), its other notes in their kind's color (`rowNotes.css`), then the enemy's status lines. */
export function RowNotes({ data }: { data: RowData }) {
  const { errors, warnings, statuses } = data
  return (
    <>
      {errors.map((error) => (
        <div key={error} className="rot-row-error-bar">
          {error}
        </div>
      ))}
      {warnings.map((warning) => (
        <div
          key={warning.message}
          className={`rot-row-warning-bar rot-row-warning-bar--${noteKind(warning.kind)}`}
        >
          {warning.message}
        </div>
      ))}
      <RowStatuses lines={statuses} />
    </>
  )
}
