import { useState } from 'react'
import type { Picks } from './LookupTable'

/** The ticked rotations; ticking all ticks what the filters show and nothing else. */
export function usePicks(shown: { id: number }[]): Picks {
  const [ids, setIds] = useState<ReadonlySet<number>>(new Set())
  const toggle = (id: number) =>
    setIds((now) => new Set(now.has(id) ? [...now].filter((one) => one !== id) : [...now, id]))
  const all = () =>
    setIds((now) => {
      const here = shown.map((row) => row.id)
      const every = here.every((id) => now.has(id))
      return new Set(every ? [...now].filter((id) => !here.includes(id)) : [...now, ...here])
    })
  return { has: (id) => ids.has(id), toggle, all }
}
