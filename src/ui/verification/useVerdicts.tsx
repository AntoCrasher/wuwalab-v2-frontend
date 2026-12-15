import { useState, type ReactNode } from 'react'
import { sendVerdict, VERDICT_LABEL, type Seen, type Verdict, type Verification } from '@/lib/verification'
import { confirmDialog, type ConfirmOptions } from '../feedback/confirm'
import { toastError, toastSuccess } from '../feedback/toast'
import { DeclineDialog } from './DeclineDialog'

const DONE: Record<Verdict, string> = {
  verify: 'verified',
  decline: 'declined',
  unverify: 'unverified',
  undecline: 'undeclined',
}

const ASKS: Partial<Record<Verdict, ConfirmOptions>> = {
  unverify: {
    title: 'Unverify this rotation?',
    message: 'It is no longer verified and goes back in the queue.',
    confirmLabel: 'Unverify',
    danger: true,
  },
  undecline: {
    title: 'Undecline this rotation?',
    message: 'The owner can request verification again.',
    confirmLabel: 'Undecline',
  },
}

export type Judged = { id: number; seen: Seen }

export type Verdicts = {
  /** the rotation a verdict is being sent for */
  busyId: number | null
  give: (rotation: Judged, verdict: Verdict) => Promise<void>
  /** the decline's dialog; the page draws it */
  dialog: ReactNode
}

/** A moderator's verdicts. `onGiven` gets the new state, or null when the server refused: what is shown may be old. */
export function useVerdicts(onGiven: (id: number, verification: Verification | null) => void): Verdicts {
  const [busyId, setBusyId] = useState<number | null>(null)
  const [declining, setDeclining] = useState<Judged | null>(null)

  const send = async ({ id }: Judged, verdict: Verdict, body: object) => {
    setBusyId(id)
    try {
      onGiven(id, await sendVerdict(id, verdict, body))
      toastSuccess(`#${id} ${DONE[verdict]}`)
    } catch (failed) {
      toastError(`Could not ${VERDICT_LABEL[verdict].toLowerCase()} #${id}`, failed)
      onGiven(id, null)
    } finally {
      setBusyId(null)
    }
  }

  const give = async (rotation: Judged, verdict: Verdict) => {
    if (verdict === 'decline') {
      setDeclining(rotation)
      return
    }
    const ask = ASKS[verdict]
    if (ask === undefined || (await confirmDialog(ask))) {
      await send(rotation, verdict, verdict === 'verify' ? rotation.seen : {})
    }
  }

  const dialog = declining !== null && (
    <DeclineDialog
      onClose={() => setDeclining(null)}
      onDecline={(note) => {
        setDeclining(null)
        void send(declining, 'decline', { note })
      }}
    />
  )
  return { busyId, give, dialog }
}
