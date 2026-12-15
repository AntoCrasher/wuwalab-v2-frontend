import { problemsOf } from '@/lib/calculations'
import type { Calculations } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import type { Cast } from '../shared/cast'
import { DialogGroup, DialogLine, LookGroup, Problems } from '../shared/DialogParts'
import { RotationDialog } from '../shared/RotationDialog'
import { ActionButton } from './ActionButton'
import { offered } from './rotationActions'
import { day, whole } from './rotationFigures'
import type { RotationActions } from './useRotationActions'

/** What the page's calculations refused or noted about it; its errors are the dialog's own. */
const issuesFor = (id: number, calculations: Calculations) =>
  calculations.batches
    .flatMap((batch) => batch.items)
    .filter((item) => item.rotationId === id && item.state !== 'failed')
    .flatMap(problemsOf)

type Props = {
  row: LookupRow
  cast: Cast
  actions: RotationActions
  calculations: Calculations
  onClose: () => void
}

/** A rotation's figures and dates, what its calculations noted, and its actions. */
export function FiguresDialog({ row, cast, actions, calculations, onClose }: Props) {
  const problems = issuesFor(row.id, calculations)
  const kinds = offered(row)
  return (
    <RotationDialog
      row={row}
      cast={cast}
      onClose={onClose}
      footer={kinds.includes('unpublish') && <ActionButton kind="unpublish" row={row} actions={actions} />}
    >
      <DialogLine label="Figures">
        {whole(row.result?.totalDamage)} dmg · {whole(row.result?.durationFrames)} frames · {row.rowCount}{' '}
        rows
      </DialogLine>
      <DialogLine label="Dates">
        created {day(row.createdAt)} · published {day(row.publishedAt)} · updated {day(row.updatedAt)}
      </DialogLine>
      {problems.length > 0 && <Problems lines={problems} />}
      <LookGroup row={row} />
      <DialogGroup label="Engine">
        {kinds
          .filter((kind) => kind !== 'unpublish')
          .map((kind) => (
            <ActionButton key={kind} kind={kind} row={row} actions={actions} />
          ))}
      </DialogGroup>
    </RotationDialog>
  )
}
