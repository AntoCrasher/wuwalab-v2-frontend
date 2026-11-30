import { useRef, useState, type CSSProperties } from 'react'
import { weaponColor, type SimWeapon } from '@/lib/sim/simWeapons'
import { CharacterIcon, useTerms } from '@/ui'
import { PickerSearch } from './PickerSearch'
import { useClickAway } from './useClickAway'
import { usePickKeys } from './usePickKeys'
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
 * weapon of the character's type (icon, name, rarity). A character always holds one. The first match is active: Enter
 * picks it, the arrows move. Escape or a press outside closes it.
 */
export function WeaponPicker({ weapons, current, signature, color, onPick, onClose }: Props) {
  const [query, setQuery] = useState('')
  const { lists } = useTerms()
  const box = useRef<HTMLDivElement>(null)
  useClickAway(box, onClose)
  const list = weapons.filter((weapon) => weapon.name.toLowerCase().includes(query.trim().toLowerCase()))
  const keys = usePickKeys({
    box,
    ids: list.map((weapon) => weapon.id),
    onPick: (index) => onPick(list[index]!.id),
    onClose,
  })
  return (
    <div ref={box} className="slot-picker" role="listbox" aria-label="Weapon">
      <PickerSearch
        placeholder="Search weapons"
        query={query}
        onQuery={setQuery}
        onKeyDown={keys.onKeyDown}
      />
      <div className="slot-picker-list">
        {list.length === 0 && <p className="slot-picker-empty">No weapon matches.</p>}
        {list.map((weapon, index) => (
          <button
            key={weapon.id}
            type="button"
            role="option"
            aria-selected={weapon.id === current}
            className={index === keys.active ? 'slot-picker-opt is-active' : 'slot-picker-opt'}
            style={{ '--cc': weaponColor(weapon, color, lists) } as CSSProperties}
            onMouseEnter={() => keys.setActive(index)}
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
