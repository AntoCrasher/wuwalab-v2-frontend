import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { getJson } from '@/lib/api'
import type { TermList } from '@/lib/terms'
import { EmptyNote } from '../feedback/EmptyNote'
import { TermsContext } from './termsContext'

type State =
  { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; lists: TermList[] }

/**
 * The game terms (names and colors) every page draws badges from. Nothing renders until they are in: a badge drawn
 * before that showed the bare id ("5", "2") for a frame.
 */
export function TermsProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState<State>({ state: 'loading' })

  useEffect(() => {
    getJson<TermList[]>('/api/terms')
      .then((lists) => setLoaded({ state: 'ready', lists }))
      .catch((failure: unknown) =>
        setLoaded({ state: 'error', message: failure instanceof Error ? failure.message : String(failure) }),
      )
  }, [])

  const value = useMemo(
    () => ({
      lists: loaded.state === 'ready' ? loaded.lists : [],
      setLists: (lists: TermList[]) => setLoaded({ state: 'ready', lists }),
    }),
    [loaded],
  )

  if (loaded.state === 'error') {
    return <EmptyNote>Could not load the game terms: {loaded.message}</EmptyNote>
  }
  return loaded.state === 'ready' ? <TermsContext value={value}>{children}</TermsContext> : null
}
