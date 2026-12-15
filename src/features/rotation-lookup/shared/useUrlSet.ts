import { useMemo } from 'react'
import { useUrlParam } from '@/ui'

/** A set of picks kept in the address, comma-separated; none picked leaves the address. */
export function useUrlSet(key: string) {
  const [text, setText] = useUrlParam<string>(key, '')
  const picked = useMemo(() => new Set(text.split(',').filter(Boolean)), [text])
  const set = (next: Iterable<string>) => setText([...next].join(','))
  const toggle = (value: string) =>
    set(picked.has(value) ? [...picked].filter((one) => one !== value) : [...picked, value])
  return { picked, set, toggle }
}
