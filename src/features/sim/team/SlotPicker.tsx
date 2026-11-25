import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from 'react'
import { CharacterIcon } from '@/ui'
import type { Member } from '../simTeam'
import './slotPicker.css'

/** A character as the picker lists it: `meta` is its element and weapon, or the slot it already fills. */
export type PickItem = { member: Member; meta: string; taken: boolean }

type Props = {
  items: PickItem[]
  current: number | null
  onPick: (id: number) => void
  /** shown when the slot has a character: empties it */
  onRemove: (() => void) | null
  onClose: () => void
}

function matches(item: PickItem, query: string): boolean {
  const text = `${item.member.label} ${item.meta}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

/** Arrow keys move over the characters that can be picked, Enter picks, Escape closes. */
function useKeys(list: PickItem[], onPick: (id: number) => void, onClose: () => void) {
  const [active, setActive] = useState(0)
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step !== 0) {
      event.preventDefault()
      setActive((index) => Math.min(list.length - 1, Math.max(0, index + step)))
    } else if (event.key === 'Enter') {
      const item = list[active]
      if (item !== undefined && !item.taken) {
        onPick(item.member.id)
      }
    } else if (event.key === 'Escape') {
      onClose()
    }
  }
  return { active, setActive, onKeyDown }
}

/** A press anywhere outside the picker and its card closes it. */
function useClickAway(box: RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const away = (event: MouseEvent) => {
      if (box.current !== null && !box.current.parentElement?.contains(event.target as Node)) {
        onClose()
      }
    }
    window.addEventListener('mousedown', away)
    return () => window.removeEventListener('mousedown', away)
  }, [box, onClose])
}

type RowProps = {
  item: PickItem
  isCurrent: boolean
  isActive: boolean
  onHover: () => void
  onPick: (id: number) => void
}

/** A row: portrait, name in the character's color, element and weapon (or its slot when it is already on the team). */
function PickRow({ item, isCurrent, isActive, onHover, onPick }: RowProps) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={isCurrent}
      className={['slot-picker-opt', isActive ? 'is-active' : '', item.taken ? 'is-disabled' : ''].join(' ')}
      style={{ '--cc': item.member.color } as CSSProperties}
      disabled={item.taken}
      onMouseEnter={onHover}
      onClick={() => onPick(item.member.id)}
    >
      <CharacterIcon icon={item.member.icon} name={item.member.label} size={28} />
      <span className="slot-picker-name">{item.member.label}</span>
      <span className="slot-picker-meta">{item.meta}</span>
    </button>
  )
}

/**
 * v1's slot picker (team_slot.css, slotPicker.js): under its card and as wide as it, a search on top, one row per
 * character (portrait, name in its color, element and weapon), "Remove from team" at the foot.
 */
export function SlotPicker({ items, current, onPick, onRemove, onClose }: Props) {
  const [query, setQuery] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const list = useMemo(() => items.filter((item) => matches(item, query)), [items, query])
  const keys = useKeys(list, onPick, onClose)
  useClickAway(box, onClose)

  return (
    <div ref={box} className="slot-picker" role="listbox">
      <label className="slot-picker-search">
        <span className="slot-picker-search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          type="search"
          autoFocus
          placeholder="Search by name, element or weapon"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={keys.onKeyDown}
        />
      </label>
      <div className="slot-picker-list">
        {list.length === 0 && <p className="slot-picker-empty">No character matches.</p>}
        {list.map((item, index) => (
          <PickRow
            key={item.member.id}
            item={item}
            isCurrent={item.member.id === current}
            isActive={index === keys.active}
            onHover={() => keys.setActive(index)}
            onPick={onPick}
          />
        ))}
      </div>
      {onRemove !== null && (
        <button type="button" className="slot-picker-clear" onClick={onRemove}>
          Remove from team
        </button>
      )}
    </div>
  )
}
