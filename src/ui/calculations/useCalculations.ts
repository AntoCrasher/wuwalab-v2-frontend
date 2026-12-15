import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchBatch,
  fetchCalculations,
  startCalculation,
  stopCalculation,
  type CalculationBatch,
  type CalculationKind,
} from '@/lib/calculations'
import { toastError, toastInfo } from '../feedback/toast'

const POLL_MS = 1000

type Follow = { id: number; take: (batch: CalculationBatch) => void; finished: () => void }

/** Reads a batch every second until it is finished; a missed read is tried again (the batch goes on without the page). */
function follow({ id, take, finished }: Follow): () => void {
  let timer = 0
  let live = true
  const read = async () => {
    const batch = await fetchBatch(id).catch(() => null)
    if (!live) {
      return
    }
    if (batch !== null) {
      take(batch)
    }
    if (batch !== null && batch.finishedAt !== null) {
      finished()
      return
    }
    timer = window.setTimeout(() => void read(), POLL_MS)
  }
  void read()
  return () => {
    live = false
    window.clearTimeout(timer)
  }
}

/** The batches on screen, each followed until it is finished; `onFinished` hears each end once. */
function useFollowed(onFinished: () => void) {
  const [batches, setBatches] = useState<CalculationBatch[]>([])
  const following = useRef(new Map<number, () => void>())
  const heard = useRef(onFinished)
  useEffect(() => {
    heard.current = onFinished
  })
  useEffect(() => {
    const open = following.current
    return () => {
      open.forEach((end) => end())
      open.clear()
    }
  }, [])
  const add = useCallback((id: number) => {
    if (following.current.has(id)) {
      return
    }
    const take = (batch: CalculationBatch) =>
      setBatches((now) =>
        now.some((one) => one.id === id) ? now.map((one) => (one.id === id ? batch : one)) : [...now, batch],
      )
    following.current.set(id, follow({ id, take, finished: () => heard.current() }))
  }, [])
  const close = (id: number) => setBatches((now) => now.filter((one) => one.id !== id))
  return { batches, add, close }
}

/** The calculations a page shows: every unfinished one when it opens, then the ones started here. They run on the server. */
export function useCalculations(onFinished: () => void) {
  const { batches, add, close } = useFollowed(onFinished)
  const [service, setService] = useState(true)

  useEffect(() => {
    let live = true
    fetchCalculations()
      .then((list) => {
        if (live) {
          setService(list.service.running)
          list.batches.filter((one) => one.finishedAt === null).forEach((one) => add(one.id))
        }
      })
      .catch((error: unknown) => toastError('The calculations could not be loaded', error))
    return () => {
      live = false
    }
  }, [add])

  const start = async (kind: CalculationKind, ids: number[], acceptWarnings = false) => {
    try {
      const started = await startCalculation(kind, ids, acceptWarnings)
      add(started.id)
      if (started.already > 0) {
        toastInfo(`${started.already} already waiting`)
      }
      setService((await fetchCalculations()).service.running)
    } catch (error) {
      toastError('The calculation did not start', error)
    }
  }
  const stop = (id: number) => {
    stopCalculation(id).catch((error: unknown) => toastError('The calculation did not stop', error))
  }
  return { batches, service, start, stop, close }
}

export type Calculations = ReturnType<typeof useCalculations>
