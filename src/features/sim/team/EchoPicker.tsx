import { useRef, useState, type CSSProperties } from 'react'
import { ECHO_KIND_LABELS, type SimEcho } from '@/lib/sim/simEchoes'
import { useClickAway } from './useClickAway'
import './slotPicker.css'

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

/** One echo of the list: its name in its color, then what its Q casts and its cooldown. */
function EchoOption(props: { echo: SimEcho; isCurrent: boolean; onPick: (id: number) => void }) {
  const { echo, isCurrent, onPick } = props
  return (
    <button
      type="button"
      role="option"
      aria-selected={isCurrent}
      className="slot-picker-opt echo-picker-opt"
      onClick={() => onPick(echo.id)}
    >
      <span className="slot-picker-name" style={echo.color === null ? undefined : { color: echo.color }}>
        {echo.name}
      </span>
      <span className="slot-picker-meta">{metaOf(echo)}</span>
    </button>
  )
}

/**
 * The main echo picker under a team card (the first echo's name opens it), like the weapon one: a search on top,
 * None, then one row per imported echo, whatever its sonata or cost (for testing: the set is not modeled yet).
 * Escape or a press outside closes it.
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
  return (
    <div ref={box} className="slot-picker" role="listbox" aria-label="Main echo">
      <label className="slot-picker-search">
        <span className="slot-picker-search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          type="search"
          autoFocus
          placeholder="Search echoes"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => (event.key === 'Escape' ? onClose() : undefined)}
        />
      </label>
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
        {list.map((echo) => (
          <EchoOption key={echo.id} echo={echo} isCurrent={echo.id === current} onPick={onPick} />
        ))}
      </div>
    </div>
  )
}
