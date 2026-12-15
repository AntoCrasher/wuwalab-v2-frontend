import { Button } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { ACTIONS, type ActionKind } from './rotationActions'
import type { RotationActions } from './useRotationActions'

type Props = { kind: ActionKind; row: LookupRow; actions: RotationActions }

/** One action on one rotation; while the queue has the rotation it waits, the one under way saying so. */
export function ActionButton({ kind, row, actions }: Props) {
  const job = actions.jobOf(row.id)
  const { label, effect, variant } = ACTIONS[kind]
  const own = job !== null && job.kind === (kind === 'republish' ? 'publish' : kind)
  return (
    <Button
      variant={variant}
      size="sm"
      label={own ? (job.running ? 'Running…' : 'Queued') : label}
      tooltip={effect}
      isDisabled={job !== null}
      onClick={() => void actions.run(kind, [row])}
    />
  )
}
