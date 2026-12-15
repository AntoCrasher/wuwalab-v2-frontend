import { useEffect, useState } from 'react'
import { toastError, toastSuccess } from '@/ui'
import { answerCredit, fetchCredits, type Credit } from './creditsApi'

/** The viewer's credits (null: loading) and answering them; `pending`: the ones not answered yet. */
export function useCredits() {
  const [credits, setCredits] = useState<Credit[] | null>(null)
  const [busy, setBusy] = useState<number | null>(null)

  useEffect(() => {
    fetchCredits()
      .then((loaded) => setCredits(loaded.credits))
      .catch((error: unknown) => toastError('The credits could not be loaded', error))
  }, [])

  const answer = async (id: number, confirmed: boolean) => {
    setBusy(id)
    try {
      await answerCredit(id, confirmed)
      setCredits(
        (now) =>
          now &&
          (confirmed
            ? now.map((one) => (one.id === id ? { ...one, confirmed } : one))
            : now.filter((one) => one.id !== id)),
      )
      toastSuccess(confirmed ? 'Credit accepted' : 'Your name was removed')
    } catch (error) {
      toastError('The credit was not answered', error)
    } finally {
      setBusy(null)
    }
  }
  return { credits, busy, answer, pending: (credits ?? []).filter((one) => !one.confirmed).length }
}

export type Credits = ReturnType<typeof useCredits>
