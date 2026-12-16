import { authorsText } from '@/lib/authors'
import type { V1Detail } from '@/lib/unmigrated'
import { Button, UnmigratedBadge, VerificationBadge } from '@/ui'

/** The read-only page's header: the extra info, the type and id, who made it, and the ways out. */
export function V1Header({ rotation }: { rotation: V1Detail }) {
  const { id, type, extraInfo, authors, publishedAt, ported, verified, v1Url } = rotation
  const author = authorsText(authors)
  const title = extraInfo ?? type ?? `Rotation #${id}`
  const subtitle = [type === title ? null : type, `#${id}`].filter((part) => part !== null).join(' · ')
  return (
    <div className="page-header rot-view-head">
      <h1 className="page-title">{title}</h1>
      <span className="page-subtitle">{subtitle}</span>
      {!ported && <UnmigratedBadge />}
      {verified && <VerificationBadge state="verified" />}
      <div className="rot-view-credits">
        {author !== '' && (
          <span>
            <span className="rot-view-label">Author</span> {author}
          </span>
        )}
        <span>
          <span className="rot-view-label">Published</span>{' '}
          {new Date(publishedAt).toLocaleDateString('en-US')}
        </span>
        {ported && <Button size="sm" label="Ported rotation" href={`/sim/${id}`} />}
        <Button size="sm" label="Open on v1 ↗" href={v1Url} target="_blank" />
      </div>
    </div>
  )
}
