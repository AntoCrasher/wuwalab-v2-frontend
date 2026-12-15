import { useState, type CSSProperties } from 'react'
import type { SiteCharacter } from '@/lib/siteCharacter'
import './characterThumb.css'

/** v1's CharacterThumb: the portrait, or the name's first letter when the art is missing. */
export function CharacterThumb({ character, className }: { character: SiteCharacter; className: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <span className={`${className} char-thumb`} style={{ '--char-color': character.color } as CSSProperties}>
      {failed || character.thumb === null ? (
        <span className="char-thumb-fallback">{character.name.slice(0, 1)}</span>
      ) : (
        <img src={character.thumb} alt="" loading="lazy" onError={() => setFailed(true)} />
      )}
    </span>
  )
}
