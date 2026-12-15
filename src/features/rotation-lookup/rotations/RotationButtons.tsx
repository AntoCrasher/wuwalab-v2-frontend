import type { LookupRow } from '../lookupTypes'
import { ActionButton } from './ActionButton'
import { offered } from './rotationActions'
import type { RotationActions } from './useRotationActions'

/** A row's own actions, each in its own column, so a missing one leaves its place empty. */
export function RotationButtons({ row, actions }: { row: LookupRow; actions: RotationActions }) {
  return (
    <span className="lookup-actions">
      {offered(row).map((kind) => (
        <ActionButton key={kind} kind={kind} row={row} actions={actions} />
      ))}
    </span>
  )
}
