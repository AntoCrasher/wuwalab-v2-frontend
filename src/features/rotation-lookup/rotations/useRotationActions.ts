import { useMemo, useState } from 'react'
import type { CalculationKind } from '@/lib/calculations'
import { unpublishRotation } from '@/lib/publishing'
import { confirmDialog, toastError, toastSuccess, type Calculations } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { ACTIONS, countText, type ActionKind } from './rotationActions'

type Job = { kind: CalculationKind; running: boolean }
export type Unpublishing = { done: number; total: number }

/** What each rotation is waiting for or doing in the queue, by id. */
function jobsOf(calculations: Calculations): Map<number, Job> {
  const jobs = new Map<number, Job>()
  for (const batch of calculations.batches) {
    for (const { rotationId, state } of batch.items) {
      if (state === 'running' || (state === 'waiting' && !jobs.has(rotationId))) {
        jobs.set(rotationId, { kind: batch.kind, running: state === 'running' })
      }
    }
  }
  return jobs
}

/** Takes the published copies down one by one; what fails is counted and the rest go on. */
async function unpublishAll(rows: LookupRow[], tell: (progress: Unpublishing | null) => void) {
  let failed = 0
  let reason: unknown = null
  for (const [done, row] of rows.entries()) {
    tell({ done, total: rows.length })
    try {
      await unpublishRotation(row.id)
    } catch (error) {
      failed += 1
      reason = error
    }
  }
  tell(null)
  if (failed > 0) {
    toastError(`${countText(failed)} not unpublished`, reason)
  } else {
    toastSuccess('Unpublished')
  }
}

/** The tab's actions on one or many rotations: recalculating and publishing go through the queue. */
export function useRotationActions(calculations: Calculations, reload: () => void) {
  const [unpublishing, setUnpublishing] = useState<Unpublishing | null>(null)
  const jobs = useMemo(() => jobsOf(calculations), [calculations])

  const confirmed = (kind: ActionKind, rows: LookupRow[]) =>
    kind === 'check' || (rows.length === 1 && kind !== 'unpublish')
      ? Promise.resolve(true)
      : confirmDialog({
          title: `${ACTIONS[kind].label} ${countText(rows.length)}?`,
          message: ACTIONS[kind].effect,
          confirmLabel: ACTIONS[kind].label,
          danger: kind === 'unpublish',
        })

  const run = async (kind: ActionKind, rows: LookupRow[]) => {
    if (!(await confirmed(kind, rows))) {
      return
    }
    if (kind === 'unpublish') {
      await unpublishAll(rows, setUnpublishing)
      reload()
      return
    }
    await calculations.start(
      kind === 'republish' ? 'publish' : kind,
      rows.map((row) => row.id),
    )
  }
  return { run, jobOf: (id: number) => jobs.get(id) ?? null, unpublishing }
}

export type RotationActions = ReturnType<typeof useRotationActions>
