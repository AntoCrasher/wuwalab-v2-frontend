import { useState, type ReactNode } from 'react'
import { EmptyNote } from './EmptyNote'
import { useCover } from './useCover'
import type { Loaded } from '../useJson'

type Props<T> = { loaded: Loaded<T>; children: (data: T) => ReactNode }

/**
 * What a page draws from, once it is there. While it loads, the page's loading cover is up (`LoadCover`, after a
 * quiet moment): over nothing on a first load, over what was already shown on a load that follows one (another
 * character, a list asked again), which stays drawn under it. An error is said in place.
 */
export function LoadGate<T>({ loaded, children }: Props<T>) {
  const [kept, setKept] = useState<{ data: T } | null>(null)
  if (loaded.state === 'ready' && kept?.data !== loaded.data) {
    setKept({ data: loaded.data })
  }
  useCover(loaded.state === 'loading', kept === null ? 'first' : 'again')

  if (loaded.state === 'error') {
    return <EmptyNote>Could not load: {loaded.message}</EmptyNote>
  }
  if (loaded.state === 'ready') {
    return <>{children(loaded.data)}</>
  }
  return kept === null ? null : <>{children(kept.data)}</>
}
