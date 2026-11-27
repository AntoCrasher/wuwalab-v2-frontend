import type { CSSProperties, ReactNode, Ref } from 'react'
import './charTooltip.css'

type Props = {
  character: { label: string; color: string }
  title?: string
  className?: string
  style?: CSSProperties
  ref?: Ref<HTMLDivElement>
  /** at the right end of the header line (the State card's All buffs toggle) */
  aside?: ReactNode
  children: ReactNode
}

/**
 * v1's character tooltip: a near-black box outlined in the character's color, their name in it, then a muted title
 * when it has one.
 * The caller places it (its own class) and fills the rows.
 */
export function CharTooltip({ character, title, className, style, ref, aside, children }: Props) {
  return (
    <div
      ref={ref}
      className={className === undefined ? 'char-tt' : `char-tt ${className}`}
      style={{ '--char-tt-color': character.color, ...style } as CSSProperties}
    >
      <div className="char-tt-head">
        <span className="char-tt-char" style={{ color: character.color }}>
          {character.label}
        </span>
        {title !== undefined && <span className="char-tt-title">{title}</span>}
        {aside !== undefined && <span className="char-tt-aside">{aside}</span>}
      </div>
      {children}
    </div>
  )
}
