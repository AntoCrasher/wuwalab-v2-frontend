import { getJson } from './api'

/** Who a rotation credits: a site account, or a typed name (`id` null). */
export type Author = { id: number | null; name: string; username: string | null }

export type FoundUser = {
  id: number
  displayName: string
  username: string | null
  avatarUrl: string | null
}

/** The backend's limits (`RotationAuthors`). */
export const AUTHORS_MAX = 20
export const AUTHOR_NAME_MAX = 100

/** The accounts, and the typed names already credited somewhere, that a search finds. */
export const searchPeople = (
  query: string,
  signal: AbortSignal,
): Promise<{ users: FoundUser[]; names: string[] }> =>
  getJson(`/api/users?q=${encodeURIComponent(query)}`, signal)

/** "Wind + Kaga", as v1 joins them; '' for none. */
export const authorsText = (authors: Author[]): string => authors.map((one) => one.name).join(' + ')

/** what a search reads: the names and the usernames */
export const authorWords = (authors: Author[]): string =>
  authors.flatMap((one) => (one.username === null ? [one.name] : [one.name, one.username])).join(' ')

export const sameAuthor = (one: Author, other: Author): boolean =>
  one.id === other.id && (one.id !== null || one.name.toLowerCase() === other.name.toLowerCase())

/** The same credits in the same order. */
export const sameAuthors = (one: Author[], other: Author[]): boolean =>
  one.length === other.length &&
  one.every((author, at) => {
    const beside = other[at]
    return beside !== undefined && sameAuthor(author, beside)
  })

export const authorsBody = (authors: Author[]): ({ id: number } | { name: string })[] =>
  authors.map((one) => (one.id === null ? { name: one.name } : { id: one.id }))
