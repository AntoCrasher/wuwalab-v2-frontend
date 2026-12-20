import { useState, type MouseEvent } from 'react'
import type { Lane, View } from '@/lib/sim/simLayout'
import { pick, pickedRow, type Picked } from '@/lib/sim/simPick'
import { SIXTY, type SimTimeline } from '@/lib/sim/simTypes'
import { revealRows } from '../table/revealRows'
import type { Measure } from './useMeasure'

/** px a press may move and still be a click */
const CLICK_SLACK = 4

/** Where the card goes: x / y from the dock's corner (the card is drawn on the dock, outside the scrolling body). */
export type Hover = { picked: Picked; x: number; y: number; host: Element }

/**
 * v1's hover cursor: the frame under the pointer (snapped to a whole frame), where it is on the stage, and the room
 * left to its right (the label goes on the line's left when it does not fit).
 */
export type Cursor = { x: number; frame: number; room: number }

type Args = {
  timeline: SimTimeline
  lanes: Lane[]
  view: () => View
  panBy: (dx: number) => void
  onHover: (hover: Hover | null) => void
  onCursor: (cursor: Cursor | null) => void
  onMeasure: (measure: Measure | null) => void
}

const LEFT_BUTTON = 0

/** Screen pixels per page pixel: the sim page is zoomed to fit (`useFitToWidth`), the mouse reports screen pixels. */
/**
 * Where the timeline's hover cards are drawn: a layer over the whole window at the hover-card level (SimDock), not in
 * the dock, whose own level is under the page's sticky toolbar and table head.
 */
export const CARD_LAYER = 'sim-card-layer'

/** The dock or the card layer: where the pointer still counts as on the timeline. */
export const ON_TIMELINE = `.sim-dock, .${CARD_LAYER}`

export function cardLayer(): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.${CARD_LAYER}`)
}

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

type Pan = {
  panBy: (dx: number) => void
  onMove: (clientX: number, clientY: number) => void
  onEnd: () => void
}

/** v1's timeline pan: hold the left button and drag; the timeline follows the pointer until it is let go. */
function startPan(event: MouseEvent<HTMLDivElement>, { panBy, onMove, onEnd }: Pan): void {
  const scale = screenScale(event.currentTarget)
  let last = event.clientX
  const move = (next: globalThis.MouseEvent) => {
    panBy((last - next.clientX) / scale)
    last = next.clientX
    onMove(next.clientX, next.clientY)
  }
  const up = () => {
    window.removeEventListener('mousemove', move)
    window.removeEventListener('mouseup', up)
    onEnd()
  }
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}

/** Calls `onMove` with the pointer until the button is let go. */
function followDrag(onMove: (clientX: number, clientY: number) => void): void {
  const move = (next: globalThis.MouseEvent) => onMove(next.clientX, next.clientY)
  const up = () => {
    window.removeEventListener('mousemove', move)
    window.removeEventListener('mouseup', up)
  }
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}

/**
 * The measurement (Alt + drag): from the frame under the pointer to the one it is dragged to, the cursor with it;
 * an Alt + click that goes nowhere clears the one held.
 */
function startMeasure(
  event: MouseEvent<HTMLDivElement>,
  { timeline, view, onCursor, onMeasure }: Args,
): void {
  const stage = event.currentTarget
  const at = (clientX: number, clientY: number) =>
    cursorAt(Math.max(view().labelWidth, within(stage, clientX, clientY).x), view(), timeline.fps)
  const from = at(event.clientX, event.clientY)?.frame
  onMeasure(null)
  if (from === undefined) {
    return
  }
  followDrag((clientX, clientY) => {
    const cursor = at(clientX, clientY)
    onCursor(cursor)
    onMeasure(cursor === null || cursor.frame === from ? null : { from, to: cursor.frame })
  })
}

/**
 * The frame under stage x, snapped to the nearest engine frame (60 / fps in 60 fps frames: half a frame at 120), and
 * that frame's x (null over the label column).
 */
export function cursorAt(x: number, view: View, fps: number): Cursor | null {
  if (x < view.labelWidth) {
    return null
  }
  const step = SIXTY / fps
  const frame = Math.round((x - view.labelWidth + view.scrollX) / view.zoom / step) * step
  const at = view.labelWidth + frame * view.zoom - view.scrollX
  return { x: at, frame, room: view.width - at }
}

/** The cursor on a frame in the view (a locked card's: it stays on its frame as the timeline pans); null off the view. */
export function cursorOn(frame: number, view: View): Cursor | null {
  const at = view.labelWidth + frame * view.zoom - view.scrollX
  return at < view.labelWidth || at > view.width ? null : { x: at, frame, room: view.width - at }
}

/** A press let go where it went down (no pan) on a row's cast, input or hit: the table shows that row, as v1. */
function revealOnClick(event: MouseEvent<HTMLDivElement>, row: number | null): void {
  if (row === null) {
    return
  }
  const { clientX, clientY } = event
  const up = (end: globalThis.MouseEvent) => {
    if (Math.hypot(end.clientX - clientX, end.clientY - clientY) < CLICK_SLACK) {
      revealRows(row + 1)
    }
  }
  window.addEventListener('mouseup', up, { once: true })
}

/** What the pointer is on; nothing: undefined. */
function pickAt(event: MouseEvent<HTMLDivElement>, { timeline, lanes, view }: Args): Picked | undefined {
  const { x, y } = within(event.currentTarget, event.clientX, event.clientY)
  const cursor = cursorAt(x, view(), timeline.fps)
  return cursor === null ? undefined : (pick(timeline, lanes, view(), cursor.frame, y) ?? undefined)
}

export function useTimelinePointer(args: Args) {
  const { timeline, lanes, view, panBy, onHover, onCursor } = args
  const [isPanning, setPanning] = useState(false)
  return {
    className: isPanning ? 'sim-stage is-panning' : 'sim-stage',
    onMouseDown: (event: MouseEvent<HTMLDivElement>) => {
      if (event.button !== LEFT_BUTTON) {
        return
      }
      event.preventDefault()
      onHover(null)
      if (event.altKey) {
        startMeasure(event, args)
        return
      }
      revealOnClick(event, pickedRow(pickAt(event, args)))
      setPanning(true)
      // the cursor stays through the drag, on the frame now under the pointer
      const stage = event.currentTarget
      startPan(event, {
        panBy,
        onMove: (clientX, clientY) =>
          onCursor(cursorAt(within(stage, clientX, clientY).x, view(), timeline.fps)),
        onEnd: () => setPanning(false),
      })
    },
    onMouseMove: (event: MouseEvent<HTMLDivElement>) => {
      if (isPanning) {
        return
      }
      const { x, y } = within(event.currentTarget, event.clientX, event.clientY)
      const cursor = cursorAt(x, view(), timeline.fps)
      onCursor(cursor)
      const picked = cursor === null ? null : pick(timeline, lanes, view(), cursor.frame, y)
      const host = cardLayer()
      if (picked === null || host === null) {
        onHover(null)
        return
      }
      onHover({ picked, ...within(host, event.clientX, event.clientY), host })
    },
    onMouseLeave: () => {
      onHover(null)
      if (!isPanning) {
        onCursor(null)
      }
    },
  }
}
