import { authorsText } from '@/lib/authors'
import { isTouchDevice } from '@/lib/touchDevice'
import { Button, Tooltip, VerificationBadge } from '@/ui'
import type { Published } from './published'

function Credit({ label, children }: { label: string; children: string }) {
  return (
    <span>
      <span className="rot-view-label">{label}</span> {children}
    </span>
  )
}

/** v1's header: the extra info and the type, who made and ran it, when it was published. */
export function ViewHeader({ published }: { published: Published }) {
  const { id, type, extraInfo, authors, owner, publishedAt, access } = published
  const author = authorsText(authors)
  const title = extraInfo ?? type ?? `Rotation #${id}`
  return (
    <div className="page-header rot-view-head">
      <h1 className="page-title">{title}</h1>
      {type !== null && type !== title && <span className="page-subtitle">{type}</span>}
      {published.verified && (
        <Tooltip content="Checked by a moderator">
          <span>
            <VerificationBadge state="verified" />
          </span>
        </Tooltip>
      )}
      <div className="rot-view-credits">
        {author !== '' && <Credit label="Author">{author}</Credit>}
        {owner !== null && owner.displayName !== author && (
          <Credit label="Calced by">{owner.displayName}</Credit>
        )}
        <Credit label="Published">{new Date(publishedAt).toLocaleDateString('en-US')}</Credit>
        {access.edit && !isTouchDevice() && <Button size="sm" label="Open in sim" href={`/sim/${id}`} />}
      </div>
    </div>
  )
}
