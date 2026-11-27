import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { Lane } from '@/lib/sim/simLayout'
import { laneAt } from '@/lib/sim/simPick'
import { cardLayer, ON_TIMELINE, screenScale, type Cursor } from './useTimelinePointer'

/**
 * The State card: the character whose lane is under the pointer, the frame, and where the card goes on the dock;
 * `cursor` is the timeline cursor on that frame, which a locked card keeps.
 */
export type StateHover = {
  character: number
  frame: number
  cursor: Cursor
  x: number
  y: number
  host: Element
}

/** The card's pages: the character's buffs, the team's, the enemy's, its state (forte). */
export type StatePage = 'player' | 'team' | 'enemy' | 'state'

/** the pages in the card's order, which the wheel steps through */
export const STATE_PAGES: StatePage[] = ['player', 'team', 'enemy', 'state']

/** a trackpad sends a run of wheel events for one flick: one page per this long */
const WHEEL_GAP_MS = 150

type Pointer = { stage: HTMLElement; clientX: number; clientY: number }

/** `cursorAt`: the snapped frame under stage x (null over the label column) */
type Args = { lanes: Lane[]; cursorAt: (x: number) => Cursor | null }

function within(element: Element, clientX: number, clientY: number, scale: number): { x: number; y: number } {
  const box = element.getBoundingClientRect()
  return { x: (clientX - box.left) / scale, y: (clientY - box.top) / scale }
}

function typing(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  )
}

type Keys = { onShift: (down: boolean) => void; onSpace: () => boolean; onEscape: () => void }

/** Shift shows the card; Space locks it in place (when one is up), Esc lets it go. Not while typing in a field. */
function useStateKeys({ onShift, onSpace, onEscape }: Keys) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Shift') {
        onShift(event.type === 'keydown')
      } else if (event.type === 'keydown' && !typing(event.target)) {
        if (event.key === ' ' && onSpace()) {
          event.preventDefault()
        } else if (event.key === 'Escape') {
          onEscape()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  })
}

/** The character's lane and the frame under the pointer, and where on the dock the card goes; null off a lane. */
function hoverAt(at: Pointer | null, lanes: Lane[], cursorAt: Args['cursorAt']): StateHover | null {
  const host = at === null ? null : cardLayer()
  if (at === null || host === null) {
    return null
  }
  const scale = screenScale(at.stage)
  const { x, y } = within(at.stage, at.clientX, at.clientY, scale)
  const lane = laneAt(lanes, y)
  const cursor = cursorAt(x)
  const spot = within(host, at.clientX, at.clientY, scale)
  return lane?.character === undefined || cursor === null
    ? null
    : { character: lane.character, frame: cursor.frame, cursor, ...spot, host }
}

/**
 * While the card is up, the wheel over the dock steps through its pages (wrapping round) instead of panning the
 * timeline. With Shift held the browser turns the wheel sideways (deltaX): either direction counts.
 */
function useStateWheel(active: boolean, setPage: (step: (page: StatePage) => StatePage) => void) {
  useEffect(() => {
    if (!active) {
      return
    }
    let last = 0
    const onWheel = (event: WheelEvent) => {
      if (!(event.target instanceof Element) || event.target.closest(ON_TIMELINE) === null) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      const delta = event.deltaY === 0 ? event.deltaX : event.deltaY
      const now = performance.now()
      if (delta === 0 || now - last < WHEEL_GAP_MS) {
        return
      }
      last = now
      const step = delta > 0 ? 1 : -1
      setPage(
        (page) =>
          STATE_PAGES[(STATE_PAGES.indexOf(page) + step + STATE_PAGES.length) % STATE_PAGES.length] ?? page,
      )
    }
    window.addEventListener('wheel', onWheel, { capture: true, passive: false })
    return () => window.removeEventListener('wheel', onWheel, { capture: true })
  }, [active, setPage])
}

/**
 * v1's Shift snapshot: with Shift held over a character's lane, that character's state at the frame under the
 * pointer. Shift pressed or let go re-reads the pointer's last place, so the card comes and goes without moving it.
 * Space locks the card where it is (it stays without Shift, takes clicks, its text can be selected); Space or Esc
 * lets it go. The wheel steps through its pages.
 */
export function useStateCard({ lanes, cursorAt }: Args) {
  const [state, setState] = useState<StateHover | null>(null)
  const [locked, setLocked] = useState(false)
  const [page, setPage] = useState<StatePage>('player')
  const pointer = useRef<Pointer | null>(null)
  const shift = useRef(false)

  const place = (force = false) => {
    if (!locked || force) {
      setState(shift.current ? hoverAt(pointer.current, lanes, cursorAt) : null)
    }
  }
  const unlock = () => {
    setLocked(false)
    place(true)
  }

  useStateKeys({
    onShift: (down) => {
      shift.current = down
      place()
    },
    onSpace: () => (locked ? (unlock(), true) : state !== null && (setLocked(true), true)),
    onEscape: () => locked && unlock(),
  })
  useStateWheel(state !== null, setPage)

  return {
    state,
    locked,
    page,
    setPage,
    onMouseMove(event: MouseEvent<HTMLDivElement>) {
      pointer.current = { stage: event.currentTarget, clientX: event.clientX, clientY: event.clientY }
      shift.current = event.shiftKey
      place()
    },
    onMouseLeave() {
      pointer.current = null
      place()
    },
  }
}
