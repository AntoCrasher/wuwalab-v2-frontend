import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import './rowPick.css'

export type PickOption = { id: string; label: string }

/**
 * A list still being worked out: every name it may hold, the names settled so far, the entries found so far, and
 * `first`, which has the names given checked next.
 */
export type Pending = {
  names: string[]
  settled: ReadonlySet<string>
  found: PickOption[]
  first: (names: string[]) => void
}

/** the user has stopped typing for this long before the check is told what to look at first */
const TYPING_PAUSE = 500

/**
 * What a typed text shows while the list is worked out: its matches once every one of them is settled (never one by
 * one), until then how many are; `waiting` are the matches still to check.
 */
function pendingView(pending: Pending, query: string) {
  const matches = pending.names.filter((name) => name.toLowerCase().includes(query))
  const waiting = matches.filter((name) => !pending.settled.has(name))
  if (waiting.length > 0) {
    const note = `Checking matches: ${matches.length - waiting.length} of ${matches.length}`
    return { shown: [], note, waiting }
  }
  const shown = pending.found.filter((one) => one.label.toLowerCase().includes(query))
  return { shown, note: shown.length === 0 ? 'No match can be cast here' : null, waiting }
}

/** Tells the check which names to try next, once the typing has paused. */
function useFirst(pending: Pending | null, waiting: string[]) {
  const key = waiting.join('\n')
  const first = pending?.first
  useEffect(() => {
    if (first === undefined || key === '') {
      return
    }
    const timer = setTimeout(() => first(key.split('\n')), TYPING_PAUSE)
    return () => clearTimeout(timer)
  }, [first, key])
}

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
  /** the list is being worked out: what is being done now; no entries show until it is in */
  loading?: string | null
  /** the list being worked out, so a typed text can be answered before the rest is in */
  pending?: Pending | null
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

/**
 * A held Enter (`hold`) picks the active match the moment the typed matches are all settled, and moves on as Enter
 * does; with no match that can be cast it is dropped and the box stays open on its note.
 */
function useHeldEnter(
  state: Pick,
  input: RefObject<HTMLInputElement | null>,
  onEnter: ((shift: boolean) => void) | undefined,
) {
  const latest = useRef({ state, onEnter })
  useEffect(() => {
    latest.current = { state, onEnter }
  })
  const { held, waiting } = state.hold
  useEffect(() => {
    if (held === null || waiting) {
      return
    }
    const now = latest.current
    const option = now.state.shown[now.state.active]
    now.state.hold.set(null)
    if (option !== undefined) {
      now.state.pick(option)
      input.current?.blur()
      now.onEnter?.(held.shift)
    }
  }, [held, waiting, input])
}

type Setup = Props & { input: RefObject<HTMLInputElement | null> }

/**
 * The box's state: typed text (null: nothing typed, the row's own entry shows), where the list is (null: shut), the
 * active entry. While nothing is typed the whole list shows with the row's own entry active; typing filters by substring.
 */
function usePick({ value, options, onPick, onOpen, loading, pending = null, input, minWidth = 0 }: Setup) {
  const [typed, setTyped] = useState<string | null>(null)
  const [place, setPlace] = useState<Place | null>(null)
  // null: on the row's own entry, wherever it is once the list is in (it may still be calculating)
  const [moved, setMoved] = useState<number | null>(null)
  const query = typed?.toLowerCase().trim() ?? ''
  const working = loading ?? null
  // typed into a list still worked out: its matches are checked first and shown together when all are settled
  const early = working !== null && pending !== null && query !== '' ? pendingView(pending, query) : null
  useFirst(pending, early?.waiting ?? [])
  const listed = working === null ? options : []
  const shown =
    early?.shown ??
    (typed === null ? listed : listed.filter((one) => one.label.toLowerCase().includes(query)))
  const waiting = early !== null && early.waiting.length > 0
  // Enter pressed while the typed matches are still checked: kept, and it picks once they are all settled
  const [held, setHeld] = useState<{ shift: boolean } | null>(null)
  const loadingNote = early === null ? working : early.note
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
    setHeld(null)
  }
  const pick = (option: PickOption | undefined) => {
    close()
    if (option !== undefined) {
      onPick(option.id)
    }
  }
  const type = (text: string) => {
    setTyped(text)
    setHeld(null)
    setPlace((now) => now ?? placeOf(input.current, minWidth))
    setMoved(0)
  }
  const hold = { held, waiting, set: setHeld, on: held !== null && waiting }
  return { typed, place, active, shown, loading: loadingNote, hold, setActive, openList, close, pick, type }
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
      if (state.place !== null && state.hold.waiting) {
        state.hold.set({ shift: event.shiftKey })
        return
      }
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
      {state.loading !== null && (
        <div className="rot-ac-loading-row">
          <span className="rot-ac-loading">{state.loading}</span>
          {state.hold.on && <span className="rot-ac-held">Enter held</span>}
        </div>
      )}
      {state.loading === null && state.shown.length === 0 && <div className="rot-ac-empty">No match</div>}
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
  useHeldEnter(state, input, props.onEnter)
  return (
    <div className="rot-ac-wrap">
      <input
        ref={input}
        className={state.hold.on ? 'rot-ac-input is-held' : 'rot-ac-input'}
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
