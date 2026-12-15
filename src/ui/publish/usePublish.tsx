import { useState, type ReactNode } from 'react'
import { publishRotation, unpublishRotation, type PublishAnswer, type PublishedFacts } from '@/lib/publishing'
import { confirmDialog } from '../feedback/confirm'
import { toastError, toastSuccess } from '../feedback/toast'
import { PublishIssuesDialog } from './PublishIssuesDialog'

export type Publishing = {
  /** the rotation being published or unpublished */
  busyId: number | null
  publish: (id: number) => Promise<void>
  unpublish: (id: number) => Promise<void>
  /** the checks dialog; the page draws it */
  dialog: ReactNode
}

/** Publishing and unpublishing a rotation; every rule is the backend's, its findings are shown here. */
export function usePublish(onChanged: (rotation: PublishedFacts) => void): Publishing {
  const [busyId, setBusyId] = useState<number | null>(null)
  const [found, setFound] = useState<{ id: number; answer: PublishAnswer } | null>(null)

  const send = async (id: number, acceptWarnings: boolean) => {
    setFound(null)
    setBusyId(id)
    try {
      const answer = await publishRotation(id, acceptWarnings)
      if (answer.rotation === null) {
        setFound({ id, answer })
        return
      }
      onChanged(answer.rotation)
      toastSuccess('Published')
    } catch (failed) {
      toastError('Publish failed', failed)
    } finally {
      setBusyId(null)
    }
  }

  const unpublish = async (id: number) => {
    const confirmed = await confirmDialog({
      title: 'Unpublish this rotation?',
      message: 'Its published copy and that copy’s result are removed. The rotation itself stays as it is.',
      confirmLabel: 'Unpublish',
      danger: true,
    })
    if (!confirmed) {
      return
    }
    setBusyId(id)
    try {
      onChanged(await unpublishRotation(id))
      toastSuccess('Unpublished')
    } catch (failed) {
      toastError('Unpublish failed', failed)
    } finally {
      setBusyId(null)
    }
  }

  const dialog = found !== null && (
    <PublishIssuesDialog
      refusals={found.answer.refusals}
      warnings={found.answer.warnings}
      onClose={() => setFound(null)}
      onAccept={() => void send(found.id, true)}
    />
  )
  return { busyId, publish: (id) => send(id, false), unpublish, dialog }
}
