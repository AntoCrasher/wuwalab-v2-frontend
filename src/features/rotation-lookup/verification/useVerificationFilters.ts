import { useMemo } from 'react'
import { useUrlParam } from '@/ui'
import { ownerCounts, ownerKey, searchText, type Cast } from '../shared/cast'
import { useUrlSet } from '../shared/useUrlSet'
import type { VerificationRow } from './verificationTypes'

/** The search (?q) and who calced it (?by) over a list. */
export function useVerificationFilters(rows: VerificationRow[], cast: Cast) {
  const [query, setQuery] = useUrlParam<string>('q', '')
  const owners = useUrlSet('by')
  const shown = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
    return rows.filter((row) => {
      const text = searchText(row, cast)
      return (
        (owners.picked.size === 0 || owners.picked.has(ownerKey(row))) &&
        terms.every((term) => text.includes(term))
      )
    })
  }, [rows, cast, query, owners.picked])
  return { query, setQuery, owners, shown, ownerCounts: useMemo(() => ownerCounts(rows), [rows]) }
}
