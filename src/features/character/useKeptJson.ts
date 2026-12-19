import { useState } from 'react'
import { useJson, type Loaded } from '@/ui'

/**
 * Fetches `path` again whenever `refetch` is called, and keeps the last data in while a refetch loads (React's
 * "adjust state while rendering"), so a page stays as it was (open rows and all) until the new data is in.
 */
export function useKeptJson<T>(path: string): { loaded: Loaded<T>; data: T | null; refetch: () => void } {
  const [revision, setRevision] = useState(0)
  const loaded = useJson<T>(`${path}${path.includes('?') ? '&' : '?'}v=${revision}`)
  const [data, setData] = useState<T | null>(null)
  if (loaded.state === 'ready' && loaded.data !== data) {
    setData(loaded.data)
  }
  return { loaded, data, refetch: () => setRevision((was) => was + 1) }
}
