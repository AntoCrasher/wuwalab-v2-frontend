import { AUTHORS_MAX, type Author } from '@/lib/authors'
import { AuthorSearch, Token } from '@/ui'

type Props = { authors: Author[]; onChange: (authors: Author[]) => void }

/** v1's Authors: who is credited, accounts with the accent edge and typed names without, and the box that adds one. */
export function AuthorsField({ authors, onChange }: Props) {
  const without = (at: number) => onChange(authors.filter((_, index) => index !== at))
  return (
    <div className="info-field info-field--wide">
      <span className="field-label">Authors</span>
      {authors.length > 0 && (
        <div className="info-authors">
          {authors.map((one, at) => (
            <Token
              key={one.id ?? `name:${one.name}`}
              label={one.name}
              size="sm"
              className={one.id === null ? '' : 'is-linked'}
              onRemove={() => without(at)}
            />
          ))}
        </div>
      )}
      {authors.length < AUTHORS_MAX && (
        <AuthorSearch
          authors={authors}
          onPick={(author) => onChange([...authors, author])}
          onTakeLast={() => without(authors.length - 1)}
        />
      )}
    </div>
  )
}
