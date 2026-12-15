import { useMemo } from 'react'
import { authorWords } from '@/lib/authors'
import type { PublishState } from '@/lib/publishing'
import { useUrlFlag, useUrlParam, type PickerOption } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { characterOf, ownerKey, ownerText, teamText, type Cast } from './cast'
import { useUrlSet } from './useUrlSet'

/** A character in the filter: the male and female Rover of an element are one. */
export type CastCount = { key: string; name: string; color: string; order: number; count: number }

const positionsOf = (row: LookupRow, cast: Cast) =>
  new Set(row.characters.map((id) => String(characterOf(cast, id).position)))

function castCounts(rows: LookupRow[], cast: Cast, byCount: boolean): CastCount[] {
  const found = new Map<string, CastCount>()
  for (const row of rows) {
    for (const key of positionsOf(row, cast)) {
      const one = characterOf(cast, Number(key))
      const known = found.get(key)
      found.set(key, {
        key,
        name: one.railName,
        color: one.color,
        order: one.releaseOrder,
        count: (known?.count ?? 0) + 1,
      })
    }
  }
  return [...found.values()].sort(
    (a, b) => (byCount ? b.count - a.count : b.order - a.order) || a.name.localeCompare(b.name),
  )
}

function ownerCounts(rows: LookupRow[]): PickerOption[] {
  const found = new Map<string, PickerOption>()
  for (const row of rows) {
    const key = ownerKey(row)
    found.set(key, {
      value: key,
      label: ownerText(row),
      count: (found.get(key)?.count ?? 0) + 1,
      keywords: row.owner?.username ? [row.owner.username] : [],
    })
  }
  return [...found.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

const searchText = (row: LookupRow, cast: Cast) =>
  [
    `#${row.id}`,
    row.type,
    row.extraInfo,
    authorWords(row.authors),
    teamText(row, cast),
    ownerText(row),
    row.owner?.username,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

/** The filters every tab shares (?q, ?state, ?failed, ?by, ?characters, ?match=all, ?order=count); none picked means everything. */
export function useLookupFilters(rows: LookupRow[], cast: Cast) {
  const [query, setQuery] = useUrlParam<string>('q', '')
  const states = useUrlSet('state')
  const owners = useUrlSet('by')
  const characters = useUrlSet('characters')
  const [match, setMatch] = useUrlParam<'any' | 'all'>('match', 'any', ['any', 'all'])
  const [order, setOrder] = useUrlParam<'index' | 'count'>('order', 'index', ['index', 'count'])

  const [failedOnly, setFailedOnly] = useUrlFlag('failed')

  const inView = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
    const picked = [...characters.picked]
    return rows.filter((row) => {
      const team = positionsOf(row, cast)
      const has = (key: string) => team.has(key)
      const text = searchText(row, cast)
      return (
        (picked.length === 0 || (match === 'any' ? picked.some(has) : picked.every(has))) &&
        (owners.picked.size === 0 || owners.picked.has(ownerKey(row))) &&
        terms.every((term) => text.includes(term))
      )
    })
  }, [rows, cast, query, characters.picked, match, owners.picked])
  const shown = useMemo(
    () =>
      inView.filter(
        (row) =>
          (states.picked.size === 0 || states.picked.has(row.state)) &&
          (!failedOnly || row.failures.length > 0),
      ),
    [inView, states.picked, failedOnly],
  )

  return {
    query,
    setQuery,
    states,
    owners,
    characters,
    match,
    setMatch,
    order,
    setOrder,
    shown,
    stateCount: (state: PublishState) => inView.filter((row) => row.state === state).length,
    failedOnly,
    setFailedOnly,
    failedCount: inView.filter((row) => row.failures.length > 0).length,
    castCounts: useMemo(() => castCounts(rows, cast, order === 'count'), [rows, cast, order]),
    ownerCounts: useMemo(() => ownerCounts(rows), [rows]),
  }
}

export type LookupFilterState = ReturnType<typeof useLookupFilters>
