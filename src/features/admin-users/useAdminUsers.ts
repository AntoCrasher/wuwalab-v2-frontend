import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { sendJson } from '@/lib/api'
import { toastError, useJson } from '@/ui'
import { isBucket, type Bucket, type UserPage, type UserRow } from './adminUsersTypes'

type Flags = { moderator?: boolean; beta?: boolean }

/** The search (?q=), role (?role=) and page (?page=) in the address; a new search or role starts at page 1. */
function useUserFilters() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('role') ?? ''
  const role: Bucket = isBucket(asked) ? asked : 'all'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const q = params.get('q') ?? ''
  const write = (next: { q: string; role: string; page: number }) => {
    const copy = new URLSearchParams()
    if (next.q !== '') {
      copy.set('q', next.q)
    }
    if (next.role !== 'all') {
      copy.set('role', next.role)
    }
    if (next.page > 1) {
      copy.set('page', String(next.page))
    }
    setParams(copy, { replace: true })
  }
  return {
    q,
    role,
    page,
    search: (next: string) => write({ q: next, role, page: 1 }),
    pick: (next: string) => write({ q, role: next, page: 1 }),
    turn: (next: number) => write({ q, role, page: next }),
  }
}

/** The admin's account list: its filters, the loaded page, and the role switches' writes over the loaded rows. */
export function useAdminUsers() {
  const filters = useUserFilters()
  const [edited, setEdited] = useState<Record<number, UserRow>>({})
  const query = new URLSearchParams({
    q: filters.q,
    role: filters.role,
    page: String(filters.page),
    sort: 'id',
    dir: 'asc',
  })
  const loaded = useJson<UserPage>(`/api/admin/users?${query.toString()}`)

  const setFlags = (user: UserRow, flags: Flags) => {
    sendJson<UserRow>('PATCH', `/api/admin/users/${user.id}`, flags)
      .then((row) => setEdited((now) => ({ ...now, [row.id]: { ...user, roles: row.roles } })))
      .catch((error: unknown) => toastError('Role not changed', error))
  }

  return { ...filters, loaded, edited, setFlags }
}
