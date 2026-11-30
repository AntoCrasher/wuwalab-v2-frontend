import { useEffect, useState } from 'react'
import { getJson } from '@/lib/api'

export type Loaded<T> =
  { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; path: string; data: T }

const inFlight = new Map<string, Promise<unknown>>()

/**
 * The request for a path, the one already under way when there is one. A cancelled request still costs the server its
 * full work, and the dev build mounts every page twice: asking again made each list load twice, ahead of the sim's run.
 */
function shared<T>(path: string): Promise<T> {
  const running = inFlight.get(path)
  if (running !== undefined) {
    return running as Promise<T>
  }
  const request = getJson<T>(path).finally(() => inFlight.delete(path))
  inFlight.set(path, request)
  return request
}

export function useJson<T>(path: string): Loaded<T> {
  const [loaded, setLoaded] = useState<Loaded<T>>({ state: 'loading' })

  useEffect(() => {
    let live = true
    shared<T>(path)
      .then((data) => live && setLoaded({ state: 'ready', path, data }))
      .catch((error: unknown) => {
        if (live) {
          setLoaded({ state: 'error', message: error instanceof Error ? error.message : String(error) })
        }
      })
    return () => {
      live = false
    }
  }, [path])

  return loaded.state === 'ready' && loaded.path !== path ? { state: 'loading' } : loaded
}
