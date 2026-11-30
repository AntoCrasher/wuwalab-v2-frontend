import { useEffect, useState } from 'react'
import { getJson } from '@/lib/api'
import type { RosterEcho } from '@/lib/echoRosterTypes'
import { toastError } from '@/ui'

/** The roster's echoes by id (each one's element), loaded again after an element is set. */
export function useEchoRoster(): { byId: Map<number, RosterEcho>; reload: () => void } {
  const [echoes, setEchoes] = useState<RosterEcho[]>([])
  const reload = () => {
    getJson<RosterEcho[]>('/api/echoes')
      .then(setEchoes)
      .catch((failure: unknown) => toastError('Could not load the echoes', failure))
  }
  useEffect(reload, [])
  return { byId: new Map(echoes.map((echo) => [echo.id, echo] as const)), reload }
}
