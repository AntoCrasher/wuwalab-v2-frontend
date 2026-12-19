import { useRef, useState, type CSSProperties } from 'react'
import { ECHO_KIND_LABELS, type SimEcho } from '@/lib/sim/simEchoes'
import { CharacterIcon, PickerSearch, useClickAway, usePickKeys } from '@/ui'
import './echoPicker.css'

type Props = {
  echoes: SimEcho[]
  current: number | null
  color: string
  onPick: (id: number | null) => void
  onClose: () => void
}

function metaOf(echo: SimEcho): string {
  return `${ECHO_KIND_LABELS[echo.kind]} · ${echo.cooldown}s`
}

/** One echo of the list: its icon and name in its color, as a character's row, then what its Q casts and its cooldown. */
type OptionProps = {
  echo: SimEcho
  isCurrent: boolean
  isActive: boolean
  onHover: () => void
  onPick: (id: number) => void
}

function EchoOption(props: OptionProps) {
  const { echo, isCurrent, isActive, onHover, onPick } = props
  return (
    <button
      type="button"
      role="option"
      aria-selected={isCurrent}
      className={isActive ? 'slot-picker-opt echo-picker-opt is-active' : 'slot-picker-opt echo-picker-opt'}
      style={echo.color === null ? undefined : ({ '--cc': echo.color } as CSSProperties)}
      onMouseEnter={onHover}
      onClick={() => onPick(echo.id)}
    >
      <CharacterIcon icon={echo.headIcon ?? null} name={echo.name} size={28} />
      <span className="slot-picker-name">{echo.name}</span>
      <span className="slot-picker-meta">{metaOf(echo)}</span>
    </button>
  )
}

/**
 * The main echo picker under a team card (the first echo's name opens it), like the weapon one: a search on top,
 * None, then one row per imported echo, whatever its sonata or cost (for testing: the set is not modeled yet).
 * The first echo listed is active (never None): Enter picks it, the arrows move. Escape or a press outside closes it.
 */
export function EchoPicker({ echoes, current, color, onPick, onClose }: Props) {
  const [query, setQuery] = useState('')
  const box = useRef<HTMLDivElement>(null)
  useClickAway(box, onClose)
  // an echo switched off is not offered; the one already picked stays, so it can be seen and changed
  const list = echoes.filter(
    (echo) =>
      (echo.enabled || echo.id === current) && echo.name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const keys = usePickKeys({
    current,
    box,
    ids: list.map((echo) => echo.id),
    onPick: (index) => onPick(list[index]!.id),
    onClose,
  })
  return (
    <div ref={box} className="slot-picker" role="listbox" aria-label="Main echo">
      <PickerSearch placeholder="Search echoes" query={query} onQuery={setQuery} onKeyDown={keys.onKeyDown} />
      <div className="slot-picker-list" style={{ '--cc': color } as CSSProperties}>
        <button
          type="button"
          role="option"
          aria-selected={current === null}
          className="slot-picker-opt echo-picker-opt"
          onClick={() => onPick(null)}
        >
          <span className="slot-picker-name echo-picker-none">None</span>
        </button>
        {list.length === 0 && <p className="slot-picker-empty">No echo matches.</p>}
        {list.map((echo, index) => (
          <EchoOption
            key={echo.id}
            echo={echo}
            isCurrent={echo.id === current}
            isActive={index === keys.active}
            onHover={() => keys.setActive(index)}
            onPick={onPick}
          />
        ))}
      </div>
    </div>
  )
}
