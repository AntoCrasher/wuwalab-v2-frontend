import { useState, type MouseEvent } from 'react'
import type { Lane, View } from '@/lib/simLayout'
import { pick, type Picked } from '@/lib/simPick'
import type { SimTimeline } from '@/lib/simTypes'

/** Where the card goes: x / y from the dock's corner (the card is drawn on the dock, outside the scrolling body). */
export type Hover = { picked: Picked; x: number; y: number; host: Element }

type Args = {
  timeline: SimTimeline
  lanes: Lane[]
  view: () => View
  panBy: (dx: number) => void
  onHover: (hover: Hover | null) => void
}

const LEFT_BUTTON = 0

/** Screen pixels per page pixel: the sim page is zoomed to fit (`useFitToWidth`), the mouse reports screen pixels. */
export function screenScale(element: HTMLElement): number {
  const box = element.getBoundingClientRect()
  return element.offsetWidth === 0 ? 1 : box.width / element.offsetWidth
}

/** The pointer in `element`'s own (page) pixels. */
function within(element: HTMLElement, clientX: number, clientY: number): { x: number; y: number } {
  const box = element.getBoundingClientRect()
  const scale = screenScale(element)
  return { x: (clientX - box.left) / scale, y: (clientY - box.top) / scale }
}

/** v1's timeline pan: hold the left button and drag; the timeline follows the pointer until it is let go. */
function startPan(event: MouseEvent<HTMLDivElement>, panBy: (dx: number) => void, onEnd: () => void): void {
  const scale = screenScale(event.currentTarget)
  let last = event.clientX
  const move = (next: globalThis.MouseEvent) => {
    panBy((last - next.clientX) / scale)
    last = next.clientX
  }
  const up = () => {
    window.removeEventListener('mousemove', move)
    window.removeEventListener('mouseup', up)
    onEnd()
  }
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}

export function useTimelinePointer({ timeline, lanes, view, panBy, onHover }: Args) {
  const [isPanning, setPanning] = useState(false)

  return {
    className: isPanning ? 'sim-stage is-panning' : 'sim-stage',
    onMouseDown: (event: MouseEvent<HTMLDivElement>) => {
      if (event.button !== LEFT_BUTTON) {
        return
      }
      event.preventDefault()
      onHover(null)
      setPanning(true)
      startPan(event, panBy, () => setPanning(false))
    },
    onMouseMove: (event: MouseEvent<HTMLDivElement>) => {
      if (isPanning) {
        return
      }
      const { x, y } = within(event.currentTarget, event.clientX, event.clientY)
      const picked = pick(timeline, lanes, view(), x, y)
      const host = event.currentTarget.closest<HTMLElement>('.sim-dock')
      if (picked === null || host === null) {
        onHover(null)
        return
      }
      onHover({ picked, ...within(host, event.clientX, event.clientY), host })
    },
    onMouseLeave: () => onHover(null),
  }
}
