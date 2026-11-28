import type { CSSProperties } from 'react'
import './characterIcon.css'

type Props = { icon: string | null; name: string; size?: number; bare?: boolean }

/**
 * A character's head icon, by the name the game files give it (`IconRoleHead256/T_IconRoleHead256_45_UI`),
 * exported by the parser and served by the backend. `bare` (v1's card head, `.ce-icon`) shows the image with
 * no box. With no image yet (a beta character before preload): the name's first letter, boxed.
 */
export function CharacterIcon({ icon, name, size = 28, bare = false }: Props) {
  const style = { width: size, height: size, '--icon-size': `${size}px` } as CSSProperties
  if (icon === null) {
    return (
      <span className="wl-char-icon wl-char-icon--letter" style={style} aria-hidden="true">
        {name.charAt(0).toUpperCase()}
      </span>
    )
  }
  return (
    <span
      className={bare ? 'wl-char-icon wl-char-icon--bare' : 'wl-char-icon'}
      style={style}
      aria-hidden="true"
    >
      <img src={`/images/game/${icon}.webp`} alt="" loading="lazy" draggable={false} />
    </span>
  )
}
