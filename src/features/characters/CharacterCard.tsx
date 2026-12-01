import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CHARACTER_ART, splashUrl, thumbUrl } from '@/lib/characterArt'
import { useTerm } from '@/ui'
import type { RosterCard } from './roster'

/** Base ATK is fractional for some characters: one decimal only when there is one. */
function stat(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 1 })
}

function CardStats({ card }: { card: RosterCard }) {
  return (
    <div className="char-card-stats">
      <div>
        <div className="char-card-stat-val">{stat(card.atk)}</div>
        <div className="char-card-stat-lbl">Base ATK</div>
      </div>
      <div>
        <div className="char-card-stat-val">{stat(card.hp)}</div>
        <div className="char-card-stat-lbl">Base HP</div>
      </div>
    </div>
  )
}

/**
 * v1's roster card: the splash behind a fade, element · weapon, name, stars and base stats. A character whose kit is
 * not imported is greyed and goes nowhere; one with no splash shows its thumb on an element wash.
 */
export function CharacterCard({ card }: { card: RosterCard }) {
  const element = useTerm('element', card.element)
  const weapon = useTerm('weapon_type', card.weaponType)
  const art = CHARACTER_ART[card.id]
  const splash = splashUrl(art)
  const thumb = thumbUrl(art)
  const classes = [
    'char-card',
    splash === null ? 'char-card--noart' : '',
    card.implemented ? '' : 'char-card--locked',
  ]
  const style = { '--cc': card.color ?? element?.color ?? 'var(--accent)' } as CSSProperties
  const body: ReactNode = (
    <>
      <div
        className="char-card-art"
        style={
          splash === null
            ? undefined
            : { backgroundImage: `url('${splash}')`, backgroundPosition: `center ${art?.splashY ?? 20}%` }
        }
      />
      <div className="char-card-fade" />
      {splash === null && thumb !== null && <img className="char-card-portrait" src={thumb} alt="" />}
      <div className="char-card-body">
        <div className="char-card-kicker">
          {element?.name ?? '?'} · {weapon?.name ?? '?'}
        </div>
        <div className="char-card-name">{card.name}</div>
        <div className="char-card-stars">{'★'.repeat(card.rarity)}</div>
        <CardStats card={card} />
      </div>
    </>
  )
  return card.implemented ? (
    <Link className={classes.join(' ')} style={style} to={`/characters/${card.id}`}>
      {body}
    </Link>
  ) : (
    <div className={classes.join(' ')} style={style}>
      {body}
    </div>
  )
}
