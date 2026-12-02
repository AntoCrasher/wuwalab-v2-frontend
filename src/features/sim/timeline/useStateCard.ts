import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useUrlFlag, useUrlParam } from '@/ui'
import type { Lane, View } from '@/lib/sim/simLayout'
import { laneAt } from '@/lib/sim/simPick'
import { cardLayer, cursorAt, cursorOn, ON_TIMELINE, screenScale } from './useTimelinePointer'

/**
 * The State card: the character whose lane is under the pointer (null on a lane that is no one's: an empty slot's,
 * MISC), that lane's name and color, the frame, and where the card goes on the dock.
 */
export type StateHover = {
  character: number | null
  lane: { label: string; color: string | undefined }
  frame: number
  x: number
  y: number
  host: Element
}

/** The card's pages: the character's buffs, the team's, the enemy's, its state (forte), its stats, its cooldowns. */
export type StatePage = 'self' | 'team' | 'enemy' | 'state' | 'stats' | 'cooldowns'

/** the pages in the card's order, which the wheel steps through */
export const STATE_PAGES: StatePage[] = ['self', 'team', 'enemy', 'state', 'stats', 'cooldowns']

/** a trackpad sends a run of wheel events for one flick: one page per this long */
/** wheel distance per page: one mouse-wheel notch (100 px; a line-mode wheel's 3 lines count as 100) */
const WHEEL_STEP = 100
const LINE_PX = 100 / 3

type Pointer = { stage: HTMLElement; clientX: number; clientY: number }

/** `view`: the timeline's current zoom and scroll; `fps`: the run's, the frame snap */
type Args = { lanes: Lane[]; view: () => View; fps: number }

const NO_ONES: string[] = ['misc', 'casts', 'enemy']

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
function hoverAt(at: Pointer | null, { lanes, view, fps }: Args): StateHover | null {
  const host = at === null ? null : cardLayer()
  if (at === null || host === null) {
    return null
  }
  const scale = screenScale(at.stage)
  const { x, y } = within(at.stage, at.clientX, at.clientY, scale)
  const lane = laneAt(lanes, y)
  const cursor = cursorAt(x, view(), fps)
  const spot = within(host, at.clientX, at.clientY, scale)
  // a character's lane, or one that is no one's but still the team's moment: an empty slot's, MISC, the enemy's
  const shown = lane !== undefined && (lane.character !== undefined || NO_ONES.includes(lane.kind))
  if (!shown || cursor === null) {
    return null
  }
  const of = { label: lane.label, color: lane.color }
  return { character: lane.character ?? null, lane: of, frame: cursor.frame, ...spot, host }
}

/**
 * While the card is up, the wheel over the dock steps through its pages (wrapping round) instead of panning the
 * timeline: a page per notch, however fast (a trackpad's small deltas add up to the same). With Shift held the
 * browser turns the wheel sideways (deltaX): either direction counts.
 */
function useStateWheel(active: boolean, setPage: (step: (page: StatePage) => StatePage) => void) {
  useEffect(() => {
    if (!active) {
      return
    }
    let moved = 0
    const onWheel = (event: WheelEvent) => {
      if (!(event.target instanceof Element) || event.target.closest(ON_TIMELINE) === null) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      const delta = (event.deltaY === 0 ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? LINE_PX : 1)
      // a turn of direction starts the count again
      moved = Math.sign(moved) === -Math.sign(delta) ? delta : moved + delta
      const steps = Math.trunc(moved / WHEEL_STEP)
      if (steps === 0) {
        return
      }
      moved -= steps * WHEEL_STEP
      const count = STATE_PAGES.length
      setPage((page) => STATE_PAGES[(((STATE_PAGES.indexOf(page) + steps) % count) + count) % count] ?? page)
    }
    window.addEventListener('wheel', onWheel, { capture: true, passive: false })
    return () => window.removeEventListener('wheel', onWheel, { capture: true })
  }, [active, setPage])
}

/** The card's page, in the link (`?card=`); a step goes from the page shown. */
function useCardPage(): [StatePage, (next: StatePage | ((page: StatePage) => StatePage)) => void] {
  const [page, setPage] = useUrlParam<StatePage>('card', 'self', STATE_PAGES)
  return [page, (next) => setPage(typeof next === 'function' ? next(page) : next)]
}

/**
 * v1's Shift snapshot: with Shift held over a character's lane, that character's state at the frame under the
 * pointer. Shift pressed or let go re-reads the pointer's last place, so the card comes and goes without moving it.
 * Space locks the card where it is (it stays without Shift, takes clicks, its text can be selected); Space or Esc
 * lets it go. The wheel steps through its pages.
 */
export function useStateCard(args: Args) {
  const [state, setState] = useState<StateHover | null>(null)
  const [locked, setLocked] = useState(false)
  const [page, setPage] = useCardPage()
  /** off: only the buffs the buff catalog names */
  const [allBuffs, setAllBuffs] = useUrlFlag('allbuffs')
  const pointer = useRef<Pointer | null>(null)
  const shift = useRef(false)

  const place = (force = false) => {
    if (!locked || force) {
      setState(shift.current ? hoverAt(pointer.current, args) : null)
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
    allBuffs,
    setAllBuffs,
    /** a locked card's line: on its frame wherever the timeline has panned to (null off the view) */
    lockedLine: () => (locked && state !== null ? cursorOn(state.frame, args.view()) : null),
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
