import { useRef, useState, type CSSProperties } from 'react'
import { weaponColor, type SimWeapon } from '@/lib/sim/simWeapons'
import { CharacterIcon, useTerms } from '@/ui'
import { useClickAway } from './useClickAway'
import './slotPicker.css'

type Props = {
  weapons: SimWeapon[]
  current: number
  /** the character's signature weapon, marked in the list */
  signature: number | null
  color: string
  onPick: (id: number) => void
  onClose: () => void
}

/** A weapon's rarity, and Signature on the character's own. */
function metaOf(weapon: SimWeapon, signature: number | null): string {
  return `${weapon.rarity}★${weapon.id === signature ? ' · Signature' : ''}`
}

/**
 * The weapon picker under a team card (its weapon opens it), like the character one: a search on top, one row per
 * weapon of the character's type (icon, name, rarity). A character always holds one. Escape or a press outside closes
 * it.
 */
export function WeaponPicker({ weapons, current, signature, color, onPick, onClose }: Props) {
  const [query, setQuery] = useState('')
  const { lists } = useTerms()
  const box = useRef<HTMLDivElement>(null)
  useClickAway(box, onClose)
  const list = weapons.filter((weapon) => weapon.name.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div ref={box} className="slot-picker" role="listbox" aria-label="Weapon">
      <label className="slot-picker-search">
        <span className="slot-picker-search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          type="search"
          autoFocus
          placeholder="Search weapons"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => (event.key === 'Escape' ? onClose() : undefined)}
        />
      </label>
      <div className="slot-picker-list">
        {list.length === 0 && <p className="slot-picker-empty">No weapon matches.</p>}
        {list.map((weapon) => (
          <button
            key={weapon.id}
            type="button"
            role="option"
            aria-selected={weapon.id === current}
            className="slot-picker-opt"
            style={{ '--cc': weaponColor(weapon, color, lists) } as CSSProperties}
            onClick={() => onPick(weapon.id)}
          >
            <CharacterIcon icon={weapon.icon} name={weapon.name} size={28} />
            <span className="slot-picker-name">{weapon.name}</span>
            <span className="slot-picker-meta">{metaOf(weapon, signature)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
