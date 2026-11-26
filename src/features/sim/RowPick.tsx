import { useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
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
  /** the list opens: a list that depends on the rows before can be asked for now */
  onOpen?: () => void
  /** the list is being worked out (v1's "Calculating…"): no entries show until it is in */
  loading?: boolean
}

type Place = { minWidth: number; maxHeight: number }

/**
 * v1's `_positionDrop`: under the box, 2px off, as wide as it (or `minWidth`), shorter when the screen ends first. The
 * list sits in the box's cell, so it scrolls with its row and slides under the sticky bars as the rows do.
 */
function placeOf(input: HTMLElement | null, minWidth: number): Place | null {
  if (input === null) {
    return null
  }
  const zoom = parseFloat(document.documentElement.style.zoom) || 1
  const below = (window.innerHeight - input.getBoundingClientRect().bottom - 4) / zoom
  return { minWidth, maxHeight: Math.min(220, Math.max(below, 80)) }
}

type Setup = Props & { input: RefObject<HTMLInputElement | null> }

/**
 * The box's state: typed text (null: nothing typed, the row's own entry shows), where the list is (null: shut), the
 * active entry. While nothing is typed the whole list shows with the row's own entry active; typing filters by substring.
 */
function usePick({ value, options, onPick, onOpen, loading, input, minWidth = 0 }: Setup) {
  const [typed, setTyped] = useState<string | null>(null)
  const [place, setPlace] = useState<Place | null>(null)
  // null: on the row's own entry, wherever it is once the list is in (it may still be calculating)
  const [moved, setMoved] = useState<number | null>(null)
  const query = typed?.toLowerCase().trim() ?? ''
  const listed = loading === true ? [] : options
  const shown = typed === null ? listed : listed.filter((one) => one.label.toLowerCase().includes(query))
  const active =
    moved ??
    Math.max(
      0,
      shown.findIndex((one) => one.id === value?.id),
    )
  const setActive = (index: number) => setMoved(index)
  const openList = () => {
    onOpen?.()
    setPlace(placeOf(input.current, minWidth))
    setMoved(null)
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
    setMoved(0)
  }
  return { typed, place, active, shown, loading: loading === true, setActive, openList, close, pick, type }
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
/** A list too short to scroll keeps the wheel too: over it the page never scrolls (`overscroll-behavior` covers the rest). */
function holdWheel(list: HTMLDivElement | null) {
  if (list === null) {
    return
  }
  const hold = (event: WheelEvent) => {
    if (list.scrollHeight <= list.clientHeight) {
      event.preventDefault()
    }
  }
  list.addEventListener('wheel', hold, { passive: false })
  return () => list.removeEventListener('wheel', hold)
}

/** A click on an entry: picked as Enter picks it, and the table moves on the same way (`onEnter`). */
function PickList({ state, place, onChosen }: { state: Pick; place: Place; onChosen: () => void }) {
  return (
    <div ref={holdWheel} className="rot-ac-drop" style={place as CSSProperties} role="listbox">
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
            onChosen()
          }}
        >
          {option.label}
        </div>
      ))}
      {state.loading && <div className="rot-ac-loading">Calculating…</div>}
      {!state.loading && state.shown.length === 0 && <div className="rot-ac-empty">No match</div>}
    </div>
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
      {state.place !== null && (
        <PickList
          state={state}
          place={state.place}
          onChosen={() => {
            input.current?.blur()
            props.onEnter?.(false)
          }}
        />
      )}
    </div>
  )
}
