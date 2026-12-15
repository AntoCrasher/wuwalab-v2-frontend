import { Fragment } from 'react'
import { authorsText, type Author } from '@/lib/authors'
import type { NamedColor } from '@/lib/descriptionText'
import { DescriptionText, type DescriptionContext } from './DescriptionText'
import './rotationDescription.css'

export type DescriptionHead = {
  /** the rotation's extra info; '' for none */
  title: string
  /** the rotation type; '' for none */
  difficulty: string
  team: NamedColor[]
  /** null: not published */
  publishedAt: string | null
  authors: Author[]
}

type Props = {
  text: string
  head: DescriptionHead
  context: DescriptionContext
  /** what stands in for an empty text */
  empty: string
}

/** v1's rotation description as readers see it: the rotation's particulars, then the author's text. */
export function RotationDescription({ text, head, context, empty }: Props) {
  return (
    <div className="rot-description">
      <header className="desc-info">
        {head.title !== '' && <div className="desc-info-title">{head.title}</div>}
        <div className="desc-info-team">
          {head.team.map(({ name, color }, at) => (
            <Fragment key={name}>
              {at > 0 && <span className="desc-info-sep">·</span>}
              <span className="desc-char" style={{ color }}>
                {name}
              </span>
            </Fragment>
          ))}
        </div>
        <dl className="desc-info-facts">
          {head.difficulty !== '' && (
            <>
              <dt>Difficulty</dt>
              <dd>{head.difficulty}</dd>
            </>
          )}
          {head.authors.length > 0 && (
            <>
              <dt>Author</dt>
              <dd>{authorsText(head.authors)}</dd>
            </>
          )}
          <dt>Published</dt>
          <dd className={head.publishedAt === null ? 'desc-info-dim' : undefined}>
            {head.publishedAt === null ? 'Not yet' : new Date(head.publishedAt).toLocaleDateString('en-US')}
          </dd>
        </dl>
      </header>
      <div className="desc-body">
        {text.trim() === '' ? (
          <p className="desc-empty">{empty}</p>
        ) : (
          <DescriptionText text={text} context={context} />
        )}
      </div>
    </div>
  )
}
