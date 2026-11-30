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
        <span className="ce-chev" aria-hidden="true">
          {open ? '▾' : '▸'}
        </span>
        {icon}
        <span className="ce-name ce-name-col">{name}</span>
        {tags}
        <span className="ce-count">{count}</span>
      </button>
      {open && <div className="ce-body">{children}</div>}
    </section>
  )
}
