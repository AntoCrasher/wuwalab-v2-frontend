import { useCallback, useEffect, useState } from 'react'
import { fetchEchoSets, type StoredEchoSet } from '@/lib/echo/echoSetApi'

/**
 * The stored echo sets the team cards save into and load from, loaded with the page; `put` keeps one the page wrote,
 * `reload` asks again (↺ takes a set's current echoes).
 */
export function useEchoSetStore() {
  const [sets, setSets] = useState<StoredEchoSet[]>([])
  const reload = useCallback(
    () =>
      fetchEchoSets().then((all) => {
        setSets(all)
        return all
      }),
    [],
  )
  useEffect(() => {
    void reload().catch(() => setSets([]))
  }, [reload])
  const put = useCallback(
    (set: StoredEchoSet) => setSets((all) => [...all.filter((one) => one.id !== set.id), set]),
    [],
  )
  return { sets, put, reload }
}

export type EchoSetStore = ReturnType<typeof useEchoSetStore>
