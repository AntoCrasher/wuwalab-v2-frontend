import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { Lane } from '@/lib/sim/simLayout'
import { laneAt } from '@/lib/sim/simPick'
import { screenScale, type Cursor } from './useTimelinePointer'

/** The State card: the character whose lane is under the pointer, the frame, and where the card goes on the dock. */
export type StateHover = { character: number; frame: number; x: number; y: number; host: Element }

type Pointer = { stage: HTMLElement; clientX: number; clientY: number }

/** `cursorAt`: the snapped frame under stage x (null over the label column) */
type Args = { lanes: Lane[]; cursorAt: (x: number) => Cursor | null }

function within(element: Element, clientX: number, clientY: number, scale: number): { x: number; y: number } {
  const box = element.getBoundingClientRect()
  return { x: (clientX - box.left) / scale, y: (clientY - box.top) / scale }
}

/**
 * v1's Shift snapshot: with Shift held over a character's lane, that character's state at the frame under the
 * pointer. Shift pressed or let go re-reads the pointer's last place, so the card comes and goes without moving it.
 */
export function useStateCard({ lanes, cursorAt }: Args) {
  const [state, setState] = useState<StateHover | null>(null)
  const pointer = useRef<Pointer | null>(null)
  const shift = useRef(false)

  const place = () => {
    const at = pointer.current
    const host = at?.stage.closest('.sim-dock') ?? null
    if (at === null || host === null || !shift.current) {
      setState(null)
      return
    }
    const scale = screenScale(at.stage)
    const { x, y } = within(at.stage, at.clientX, at.clientY, scale)
    const lane = laneAt(lanes, y)
    const cursor = cursorAt(x)
    const spot = within(host, at.clientX, at.clientY, scale)
    setState(
      lane?.character === undefined || cursor === null
        ? null
        : { character: lane.character, frame: cursor.frame, ...spot, host },
    )
  }

  useEffect(() => {
    const onShift = (event: KeyboardEvent) => {
      if (event.key === 'Shift') {
        shift.current = event.type === 'keydown'
        place()
      }
    }
    window.addEventListener('keydown', onShift)
    window.addEventListener('keyup', onShift)
    return () => {
      window.removeEventListener('keydown', onShift)
      window.removeEventListener('keyup', onShift)
    }
  })

  return {
    state,
    onMouseMove(event: MouseEvent<HTMLDivElement>) {
      pointer.current = { stage: event.currentTarget, clientX: event.clientX, clientY: event.clientY }
      shift.current = event.shiftKey
      place()
    },
    onMouseLeave() {
      pointer.current = null
      setState(null)
    },
  }
}
