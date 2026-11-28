import { useEffect, useState } from 'react'
import { getJson } from '@/lib/api'
import type { Loaded } from '@/ui'

export type DropdownItem = { id: number; name: string }

type Set = (loaded: Loaded<DropdownItem[]>) => void

function fetchOrder(url: string, set: Set, signal?: AbortSignal) {
  getJson<DropdownItem[]>(url, signal)
    .then((data) => set({ state: 'ready', path: url, data }))
    .catch((error: unknown) => {
      if (signal?.aborted !== true) {
        set({ state: 'error', message: error instanceof Error ? error.message : String(error) })
      }
    })
}

/** A character's abilities in the sim's skill dropdown order (`/dropdown-order`), and `reload` after a save. */
export function useDropdownOrder(url: string): { loaded: Loaded<DropdownItem[]>; reload: () => void } {
  const [loaded, setLoaded] = useState<Loaded<DropdownItem[]>>({ state: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchOrder(url, setLoaded, controller.signal)
    return () => controller.abort()
  }, [url])

  return { loaded, reload: () => fetchOrder(url, setLoaded) }
}
