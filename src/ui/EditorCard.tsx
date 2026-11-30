import { useState, type CSSProperties, type ReactNode } from 'react'

type Props = {
  color: string
  name: string
  icon?: ReactNode
  tags?: ReactNode
  count: ReactNode
  /** whether it is open, when the page keeps that (in the link); left out: the card keeps it itself */
  open?: boolean
  onToggle?: () => void
  children: ReactNode
}

export function EditorCard({ color, name, icon, tags, count, open: held, onToggle, children }: Props) {
  const [own, setOwn] = useState(false)
  const open = held ?? own
  const toggle = onToggle ?? (() => setOwn((was) => !was))

  return (
    <section
      className={open ? 'ce-card is-open' : 'ce-card'}
      style={{ '--char-color': color } as CSSProperties}
    >
      <button type="button" className="ce-head" onClick={toggle} aria-expanded={open}>
        <svg
          className={open ? 'ce-chev is-open' : 'ce-chev'}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
        {icon}
        <span className="ce-name ce-name-col">{name}</span>
        {tags}
        <span className="ce-count">{count}</span>
      </button>
      {open && <div className="ce-body">{children}</div>}
    </section>
  )
}
