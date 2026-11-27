import { useCallback, useEffect, useState } from 'react'
import { getJson, sendJson } from '@/lib/api'
import type { BuffDetail, BuffEntry, BuffSearch } from '@/lib/buffTypes'
import { forgetBuffNames, toastError, toastSuccess } from '@/ui'

export type Filter = 'all' | 'named' | 'unnamed' | 'suggested'

/** A buff opened from a link (`/admin/buffs?id=…`, the sim's state card): searched for and picked. */
function linkedId(): string | null {
  const id = new URLSearchParams(window.location.search).get('id')
  return id !== null && /^\d+$/.test(id) ? id : null
}

const EMPTY: BuffSearch = { buffs: [], characters: [], sources: [] }
const TYPING_MS = 150

function searchPath(query: string, filter: Filter, character: number): string {
  return `/api/admin/buffs?${new URLSearchParams({ q: query, filter, character: String(character) }).toString()}`
}

/** The list: the query, the filter, the character helper, and the buffs they find (again after a save). */
function useBuffSearch() {
  const [query, setQuery] = useState(() => linkedId() ?? '')
  const [filter, setFilter] = useState<Filter>('all')
  const [character, setCharacter] = useState(0)
  const [search, setSearch] = useState<BuffSearch>(EMPTY)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      getJson<BuffSearch>(searchPath(query, filter, character), controller.signal)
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
  }, [query, filter, character])

  const refresh = useCallback(() => {
    getJson<BuffSearch>(searchPath(query, filter, character))
      .then(setSearch)
      .catch((failure: unknown) => toastError('Could not search the buffs', failure))
  }, [query, filter, character])

  return { query, setQuery, filter, setFilter, character, setCharacter, search, refresh }
}

/** The buff picked: its detail once loaded (an older pick's detail is not shown), its save and its clear. */
export function useBuffCatalog() {
  const list = useBuffSearch()
  const [picked, setPicked] = useState<number | null>(() => {
    const id = linkedId()
    return id === null ? null : Number(id)
  })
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
    picked,
    setPicked,
    detail: loaded !== null && loaded.facts.id === picked ? loaded : null,
    save: (id: number, entry: BuffEntry) => write('PUT', id, entry, `${entry.name} saved`),
    clear: (id: number) => write('DELETE', id, undefined, `${id} cleared`),
  }
}
