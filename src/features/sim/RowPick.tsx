import { useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import './rowPick.css'

export type PickOption = { id: string; label: string }

type Props = {
  /** the row's own entry; its label is what the box shows */
  value: PickOption | null
  options: PickOption[]
  placeholder?: string
  /** the list is at least this wide (v1: 260 for a skill, the box's own width for a character) */
  minWidth?: number
  onPick: (id: string) => void
  /** Enter picked (with Shift or not): the table moves on (v1: the next row's box, Shift+Enter a new row) */
  onEnter?: (shift: boolean) => void
}

type Place = { left: number; top: number; width: number; maxHeight: number }

/** v1's `_positionDrop`: under the box, 2px off, as wide as it (or `minWidth`), shorter when the screen ends first. */
function placeOf(input: HTMLElement | null, minWidth: number): Place | null {
  if (input === null) {
    return null
  }
  const zoom = parseFloat(document.documentElement.style.zoom) || 1
  const rect = input.getBoundingClientRect()
  const below = (window.innerHeight - rect.bottom - 4) / zoom
  return {
    left: rect.left / zoom,
    top: (rect.bottom + 2) / zoom,
    width: Math.max(rect.width / zoom, minWidth),
    maxHeight: Math.min(220, Math.max(below, 80)),
  }
}

type Setup = Props & { input: RefObject<HTMLInputElement | null> }

/**
 * The box's state: typed text (null: nothing typed, the row's own entry shows), where the list is (null: shut), the
 * active entry. While nothing is typed the whole list shows with the row's own entry active; typing filters by substring.
 */
function usePick({ value, options, onPick, input, minWidth = 0 }: Setup) {
  const [typed, setTyped] = useState<string | null>(null)
  const [place, setPlace] = useState<Place | null>(null)
  const [active, setActive] = useState(0)
  const query = typed?.toLowerCase().trim() ?? ''
  const shown = typed === null ? options : options.filter((one) => one.label.toLowerCase().includes(query))
  const openList = () => {
    setPlace(placeOf(input.current, minWidth))
    setActive(
      Math.max(
        0,
        options.findIndex((one) => one.id === value?.id),
      ),
    )
  }
  const close = () => {
    setPlace(null)
    setTyped(null)
  }
  const pick = (option: PickOption | undefined) => {
    close()
    if (option !== undefined) {
      onPick(option.id)
    }
  }
  const type = (text: string) => {
    setTyped(text)
    setPlace((now) => now ?? placeOf(input.current, minWidth))
    setActive(0)
  }
  return { typed, place, active, shown, setActive, openList, close, pick, type }
}

type Pick = ReturnType<typeof usePick>

/** v1's `_onKeyDown`: arrows move the active entry (opening the list first), Enter picks it, Escape shuts the list. */
function keyHandler(state: Pick, onEnter: ((shift: boolean) => void) | undefined) {
  return (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (state.place === null) {
        state.openList()
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      state.setActive(Math.min(state.shown.length - 1, Math.max(0, state.active + step)))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      state.pick(state.place === null ? undefined : state.shown[state.active])
      event.currentTarget.blur()
      onEnter?.(event.shiftKey)
    } else if (event.key === 'Escape') {
      state.close()
    }
  }
}

/** Keeps the active entry in view as it moves (v1's `_setActive`: scrollIntoView nearest). */
function intoView(element: HTMLDivElement | null) {
  element?.scrollIntoView({ block: 'nearest' })
}

/** The open list under the box. */
function PickList({ state, place }: { state: Pick; place: Place }) {
  return createPortal(
    <div className="rot-ac-drop" style={place as CSSProperties} role="listbox">
      {state.shown.map((option, index) => (
        <div
          key={option.id}
          ref={index === state.active ? intoView : undefined}
          role="option"
          aria-selected={index === state.active}
          className={index === state.active ? 'rot-ac-option is-active' : 'rot-ac-option'}
          onMouseDown={(event) => {
            event.preventDefault()
            state.pick(option)
          }}
        >
          {option.label}
        </div>
      ))}
      {state.shown.length === 0 && <div className="rot-ac-empty">No match</div>}
    </div>,
    document.body,
  )
}

/**
 * v1's row autocomplete (`.rot-ac-input`, sim/dropdowns.js): a bare box in the cell; focusing it opens the whole list
 * with the row's entry active and in view, typing filters, arrows move, Enter or a click picks. Leaving it without a
 * pick puts the row's entry back.
 */
export function RowPick(props: Props) {
  const input = useRef<HTMLInputElement>(null)
  const state = usePick({ ...props, input })
  return (
    <div className="rot-ac-wrap">
      <input
        ref={input}
        className="rot-ac-input"
        value={state.typed ?? props.value?.label ?? ''}
        placeholder={props.placeholder ?? '—'}
        spellCheck={false}
        autoComplete="off"
        onFocus={state.openList}
        onChange={(event) => state.type(event.target.value)}
        onKeyDown={keyHandler(state, props.onEnter)}
        onBlur={state.close}
      />
      {state.place !== null && <PickList state={state} place={state.place} />}
    </div>
  )
}
