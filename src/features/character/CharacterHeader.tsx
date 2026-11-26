import type { CSSProperties, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { bannerUrl, CHARACTER_ART } from '@/lib/characterArt'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { Chip, HeroBanner, useTerm } from '@/ui'

const stat = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 })

/** The game's ten-thousandths as v1 shows them: 500 -> 5.0 with a small %. */
function Percent({ value }: { value: number }) {
  return (
    <>
      {(value / 100).toFixed(1)}
      <small>%</small>
    </>
  )
}

/** v1's stat strip; Energy is in the game's hundredths: 12500 -> 125. */
function Stats({ character }: { character: RosterCharacter }) {
  const items: [string, ReactNode][] = [
    ['Base ATK', stat(character.atk)],
    ['Base HP', stat(character.hp)],
    ['Base DEF', stat(character.defense)],
    ['Crit Rate', <Percent key="cr" value={character.critRate} />],
    ['Crit DMG', <Percent key="cd" value={character.critDamage} />],
    ['Max Energy', stat(character.energyMax / 100)],
  ]
  return (
    <div className="ch-stats">
      {items.map(([label, value]) => (
        <div key={label} className="ch-stat">
          <div className="ch-stat-val">{value}</div>
          <div className="ch-stat-lbl">{label}</div>
        </div>
      ))}
    </div>
  )
}

/** A Rover's two forms as Astryx toggle buttons: the shown one pressed, the other opens its page. */
function Forms({ character, forms }: { character: RosterCharacter; forms: RosterCharacter[] }) {
  const navigate = useNavigate()
  return (
    <div className="ch-forms">
      {forms.map((form) => (
        <Chip
          key={form.id}
          label={form.folder.includes('Nv') ? 'Female' : 'Male'}
          isOn={form.id === character.id}
          onToggle={() => (form.id === character.id ? null : navigate(`/characters/${form.id}`))}
        />
      ))}
    </div>
  )
}

type Props = { character: RosterCharacter; forms: RosterCharacter[]; abilities: number | null }

/**
 * v1's character hero: the full-width banner (the hero render, else the splash, at v1's offsets), the crumb,
 * element · weapon, the name, stars and how many abilities are implemented, a Rover's two forms, the stat strip.
 */
export function CharacterHeader({ character, forms, abilities }: Props) {
  const element = useTerm('element', character.element)
  const weapon = useTerm('weapon_type', character.weaponType)
  const art = CHARACTER_ART[character.id]
  const url = bannerUrl(art)
  const banner =
    url === null || art === undefined ? null : { url, x: art.heroX, y: art.heroY, scale: art.heroScale }
  const color = character.color ?? element?.color ?? 'var(--accent)'
  return (
    <HeroBanner art={banner} accent={color}>
      <div className="ch-hero" style={{ '--cc': color } as CSSProperties}>
        <div className="ch-crumb">
          <Link to="/characters">← All Characters</Link>
        </div>
        <div className="ch-kicker">
          {element?.name ?? '?'}
          <span className="ch-sep">·</span>
          <span className="ch-dim">{weapon?.name ?? '?'}</span>
        </div>
        <h1 className="ch-name">{character.name}</h1>
        <div className="ch-epithet">
          <span className="ch-stars">{'★'.repeat(character.rarity)}</span>
          {character.implemented
            ? `Fully implemented - ${abilities ?? '…'} abilities`
            : 'Not implemented yet'}
        </div>
        {forms.length > 1 && <Forms character={character} forms={forms} />}
        <Stats character={character} />
      </div>
    </HeroBanner>
  )
}
