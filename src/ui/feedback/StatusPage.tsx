import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@astryxdesign/core/Button'
import './statusPage.css'

/** One button under the copy: the first is the one to press (primary), the rest ghost. `to` a page, else `onClick`. */
export type StatusAction = { label: string; to?: string; onClick?: () => void }

type Props = {
  /** the watermark behind the copy: a number (404) or a word (Error) */
  mark: string
  kicker: string
  /** the bold half of the sentence: what happened, in a few words */
  headline: string
  /** the muted half, continuing the same sentence */
  detail?: ReactNode
  /** a smaller line under it: what to do about it, or what the server said */
  note?: ReactNode
  actions?: StatusAction[]
}

/** v1's StatusPage: a page that is only a message (nothing found, nothing loaded, something broke). */
export function StatusPage({ mark, kicker, headline, detail, note, actions = [] }: Props) {
  const navigate = useNavigate()
  // a number takes the tall watermark, a word the short one
  const word = !/^\d+$/.test(mark)
  return (
    <div className="container status-page">
      <div className="status-inner">
        <div className={word ? 'status-mark status-mark--word' : 'status-mark'} aria-hidden>
          {mark}
        </div>
        <div className="status-kicker">{kicker}</div>
        <h1 className="status-headline">
          {headline}
          {detail !== undefined && <span className="status-headline-dim"> {detail}</span>}
        </h1>
        {note !== undefined && <p className="status-text">{note}</p>}
        {actions.length > 0 && (
          <div className="status-actions">
            {actions.map((action, index) => (
              <Button
                key={action.label}
                label={action.label}
                variant={index === 0 ? 'primary' : 'ghost'}
                onClick={() => (action.to === undefined ? action.onClick?.() : void navigate(action.to))}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** v1's LoadFailed: what a page shows when what it draws from did not load; `message` is what the server said. */
export function LoadFailed({ message }: { message: string }) {
  return (
    <StatusPage
      mark="Error"
      kicker="Could not load"
      headline="This page did not load."
      detail="The server did not answer as expected."
      note={<code className="status-code">{message}</code>}
      actions={[
        { label: 'Try again', onClick: () => window.location.reload() },
        { label: 'Home', to: '/' },
      ]}
    />
  )
}
