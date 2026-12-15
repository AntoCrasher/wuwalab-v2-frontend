import { Typeahead } from '@astryxdesign/core/Typeahead'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AUTHOR_NAME_MAX, sameAuthor, searchPeople, type Author } from '@/lib/authors'
import { UserAvatar } from './UserAvatar'
import './authorSearch.css'

/** `avatarUrl` undefined: a typed name; `fresh`: one no rotation credits yet */
type Found = { author: Author; avatarUrl?: string | null; fresh: boolean }
type Item = { id: string; label: string; auxiliaryData?: Found }

type Props = {
  /** already credited: not offered again */
  authors: Author[]
  onPick: (author: Author) => void
  /** Backspace in the empty box */
  onTakeLast: () => void
}

const MIN_QUERY = 2

const typed = (name: string): Author => ({ id: null, name, username: null })

/** The accounts found, then the typed names already used, then what was typed as a new one. */
async function find(raw: string, taken: Author[], signal: AbortSignal): Promise<Item[]> {
  const query = raw.trim().slice(0, AUTHOR_NAME_MAX)
  if (query === '') {
    return []
  }
  const { users, names } =
    query.length < MIN_QUERY ? { users: [], names: [] } : await searchPeople(query, signal)
  const known = names.some((name) => name.toLowerCase() === query.toLowerCase())
  const found: Found[] = [
    ...users.map(({ id, displayName, username, avatarUrl }) => ({
      author: { id, name: displayName, username },
      avatarUrl,
      fresh: false,
    })),
    ...names.map((name) => ({ author: typed(name), fresh: false })),
    ...(known ? [] : [{ author: typed(query), fresh: true }]),
  ]
  return found
    .filter(({ author }) => !taken.some((one) => sameAuthor(one, author)))
    .map((one) => ({
      id: one.author.id === null ? `name:${one.author.name}` : `user:${one.author.id}`,
      label: one.author.name,
      auxiliaryData: one,
    }))
}

const kindOf = ({ author, fresh }: Found) => (author.id !== null ? 'User' : fresh ? 'New' : 'Text')

function Option({ found }: { found: Found }) {
  const { author, avatarUrl } = found
  return (
    <span className="author-option">
      {avatarUrl === undefined ? (
        <span className="author-option-picture author-option-text">✎</span>
      ) : (
        <UserAvatar avatarUrl={avatarUrl} displayName={author.name} className="author-option-picture" />
      )}
      <span>{author.name}</span>
      {author.username !== null && <span className="wl-dim">@{author.username}</span>}
      <span className="author-option-kind">{kindOf(found)}</span>
    </span>
  )
}

/** v1's UserSearchBox for credits: finds an account by name or handle, or takes a typed name. */
export function AuthorSearch({ authors, onPick, onTakeLast }: Props) {
  const [query, setQuery] = useState('')
  const taken = useRef(authors)
  useEffect(() => {
    taken.current = authors
  }, [authors])
  const running = useRef<AbortController | null>(null)
  const source = useMemo(
    () => ({
      bootstrap: () => [],
      search: (text: string) => {
        running.current?.abort()
        running.current = new AbortController()
        return find(text, taken.current, running.current.signal)
      },
      cancel: () => running.current?.abort(),
    }),
    [],
  )
  return (
    <Typeahead<Item>
      label="Add author"
      isLabelHidden
      size="sm"
      width="100%"
      placeholder="Add author…"
      searchSource={source}
      value={null}
      maxMenuItems={21}
      onChangeQuery={setQuery}
      onChange={(item) => item?.auxiliaryData !== undefined && onPick(item.auxiliaryData.author)}
      onKeyDown={(event) => event.key === 'Backspace' && query === '' && onTakeLast()}
      renderItem={(item) => item.auxiliaryData !== undefined && <Option found={item.auxiliaryData} />}
    />
  )
}
