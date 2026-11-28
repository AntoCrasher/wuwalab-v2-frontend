import { useSearchParams } from 'react-router-dom'

/**
 * A tab, filter or toggle kept in the address (the site's rule: every tab and filter is in the link). A missing or
 * unknown value is the fallback; the fallback itself leaves the address (the first tab is the bare link). Changes
 * replace the history entry, as a tab switch is not a page to go back to.
 */
export function useUrlParam<T extends string>(
  key: string,
  fallback: T,
  allowed?: readonly T[],
): [T, (next: T) => void] {
  const [params, setParams] = useSearchParams()
  const raw = params.get(key)
  const value =
    raw !== null && (allowed === undefined || (allowed as readonly string[]).includes(raw))
      ? (raw as T)
      : fallback
  const set = (next: T) =>
    setParams(
      (current) => {
        const copy = new URLSearchParams(current)
        if (next === fallback) {
          copy.delete(key)
        } else {
          copy.set(key, next)
        }
        return copy
      },
      // applied at once: as a transition (the data router's default) a stream of hover updates would hold it back
      { replace: true, flushSync: true },
    )
  return [value, set]
}

/** An on/off filter kept in the address: `key=1` when on, gone when off. */
export function useUrlFlag(key: string): [boolean, (on: boolean) => void] {
  const [value, set] = useUrlParam<'1' | ''>(key, '')
  return [value === '1', (on) => set(on ? '1' : '')]
}
