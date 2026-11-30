import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getJson, sendJson } from '@/lib/api'
import type { BuffDetail, BuffEntry, BuffSearch } from '@/lib/buffTypes'
import { forgetBuffNames, toastError, toastSuccess } from '@/ui'

export type Filter = 'all' | 'named' | 'unnamed' | 'suggested'

const EMPTY: BuffSearch = { buffs: [], characters: [], weapons: [], echoes: [], sources: [] }
const FILTERS: Filter[] = ['all', 'named', 'unnamed', 'suggested']

/**
 * The catalog's view in the link, so a reload or a shared link opens the same: `q` the search, `filter`, `character`,
 * `weapon`, `echo`, `id` the buff picked. A value at its default leaves the link.
 */
function useLinkState() {
  const [params, setParams] = useSearchParams()
  // every change in one update: two in a row would each start from the same link and the second wipe the first
  const set = useCallback(
    (values: Record<string, string>) =>
      setParams(
        (was) => {
          const next = new URLSearchParams(was)
          for (const [key, value] of Object.entries(values)) {
            // an empty search stays (`q=`): it is not the id a link opened with
            const unset = (value === '' && key !== 'q') || value === '0'
            if (unset || (key === 'filter' && value === 'all')) {
              next.delete(key)
            } else {
              next.set(key, value)
            }
          }
          return next
        },
        { replace: true },
      ),
    [setParams],
  )
  const number = (key: string) => (/^\d+$/.test(params.get(key) ?? '') ? Number(params.get(key)) : 0)
  const filter = FILTERS.find((one) => one === params.get('filter')) ?? 'all'
  // a buff opened from a link with no search (`/admin/buffs?id=…`) is searched for until one is typed
  const [opened] = useState(() => params.get('id') ?? '')
  return {
    query: params.get('q') ?? opened,
    filter,
    character: number('character'),
    weapon: number('weapon'),
    echo: number('echo'),
    picked: number('id'),
    set,
  }
}
const TYPING_MS = 150

type Narrow = { query: string; filter: Filter; character: number; weapon: number; echo: number }

function searchPath({ query, filter, character, weapon, echo }: Narrow): string {
  const params = {
    q: query,
    filter,
    character: String(character),
    weapon: String(weapon),
    echo: String(echo),
  }
  return `/api/admin/buffs?${new URLSearchParams(params).toString()}`
}

/**
 * The list: the query, the filter, the character, weapon and echo helpers (all in the link), and the buffs they find (again
 * after a save).
 */
function useBuffSearch() {
  const link = useLinkState()
  const { query, filter, character, weapon, echo, picked, set } = link
  const [search, setSearch] = useState<BuffSearch>(EMPTY)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      getJson<BuffSearch>(searchPath({ query, filter, character, weapon, echo }), controller.signal)
        .then(setSearch)
        .catch(
          (failure: unknown) =>
            controller.signal.aborted || toastError('Could not search the buffs', failure),
        )
    }, TYPING_MS)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query, filter, character, weapon, echo])

  const refresh = useCallback(() => {
    getJson<BuffSearch>(searchPath({ query, filter, character, weapon, echo }))
      .then(setSearch)
      .catch((failure: unknown) => toastError('Could not search the buffs', failure))
  }, [query, filter, character, weapon, echo])

  return {
    query,
    setQuery: (next: string) => set({ q: next }),
    filter,
    setFilter: (next: Filter) => set({ filter: next }),
    character,
    setCharacter: (next: number) => set({ character: String(next) }),
    weapon,
    setWeapon: (next: number) => set({ weapon: String(next) }),
    echo,
    setEcho: (next: number) => set({ echo: String(next) }),
    picked: picked === 0 ? null : picked,
    // the search goes in the link too (`q=` when empty): a reload keeps the list instead of searching the pick
    setPicked: (next: number) => set({ q: query, id: String(next) }),
    search,
    refresh,
  }
}

/** The buff picked: its detail once loaded (an older pick's detail is not shown), its save and its clear. */
export function useBuffCatalog() {
  const list = useBuffSearch()
  const { picked } = list
  const [loaded, setLoaded] = useState<BuffDetail | null>(null)

  useEffect(() => {
    if (picked === null) {
      return
    }
    const controller = new AbortController()
    getJson<BuffDetail>(`/api/admin/buffs/${picked}`, controller.signal)
      .then(setLoaded)
      .catch(
        (failure: unknown) => controller.signal.aborted || toastError('Could not load the buff', failure),
      )
    return () => controller.abort()
  }, [picked])

  const { refresh } = list
  const write = useCallback(
    (method: 'PUT' | 'DELETE', id: number, entry: BuffEntry | undefined, done: string) => {
      sendJson<BuffDetail>(method, `/api/admin/buffs/${id}`, entry)
        .then((next) => {
          setLoaded(next)
          forgetBuffNames()
          refresh()
          toastSuccess(done)
        })
        .catch((failure: unknown) =>
          toastError(`Could not ${method === 'PUT' ? 'save' : 'clear'} the buff`, failure),
        )
    },
    [refresh],
  )

  return {
    ...list,
    detail: loaded !== null && loaded.facts.id === picked ? loaded : null,
    save: (id: number, entry: BuffEntry) => write('PUT', id, entry, `${entry.name} saved`),
    clear: (id: number) => write('DELETE', id, undefined, `${id} cleared`),
  }
}
