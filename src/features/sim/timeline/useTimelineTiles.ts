import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { frameAt, type View } from '@/lib/sim/simLayout'
import { screenScale } from './useTimelinePointer'

export const TILE = 1024
export const MIN_ZOOM = 0.5
// v1 timelineToggle.js: at most 20 px a frame
export const MAX_ZOOM = 20
const ZOOM_STEP = 1.15
// v1 timelineToggle.js: a plain wheel pans deltaY x 0.4 px
const WHEEL_PAN = 0.4
const SPARE_TILES = 1

/**
 * `runWidth`: the run's last frame in px; v1 pans until the view's left edge reaches it (timelineToggle.js maxOff).
 * `startWidth`: where the strip starts in px, 0 or before it (a key that went down before the round).
 */
type Args = {
  runWidth: number
  startWidth: number
  labelWidth: number
  zoom: number
  setZoom: (zoom: number) => void
}
type Range = [number, number]

function useWidth(element: { current: HTMLDivElement | null }): number {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const node = element.current
    if (node === null) {
      return
    }
    const observer = new ResizeObserver(() => setWidth(node.clientWidth))
    observer.observe(node)
    return () => observer.disconnect()
  }, [element])
  return width
}

function rangeOf(scroll: number, width: number, start: number, stripWidth: number): Range {
  const last = Math.max(0, Math.ceil(stripWidth / TILE) - 1)
  const first = Math.max(Math.floor(start / TILE), Math.floor(scroll / TILE) - SPARE_TILES)
  return [first, Math.min(last, Math.floor((scroll + width) / TILE) + SPARE_TILES)]
}

/**
 * The strip of drawn tiles slides under a fixed viewport: a pan moves it with a transform and draws nothing; a tile is
 * drawn when it first comes near the view (`range`, kept in state, changes only when a tile boundary is crossed).
 */
export function useTimelineTiles({ runWidth, startWidth, labelWidth, zoom, setZoom }: Args) {
  const viewport = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const scrollRef = useRef(0)
  // the strip's start as last placed: a view at it stays at the start when the start moves
  const edge = useRef(0)
  const width = useWidth(viewport)
  const [range, setRange] = useState<Range>([0, 0])

  const place = useCallback(() => {
    const atStart = scrollRef.current <= edge.current + 0.5
    edge.current = startWidth
    scrollRef.current = atStart ? startWidth : Math.max(startWidth, Math.min(scrollRef.current, runWidth))
    strip.current?.style.setProperty('transform', `translateX(${-scrollRef.current}px)`)
    const next = rangeOf(scrollRef.current, width, startWidth, runWidth + width)
    setRange((current) => (current[0] === next[0] && current[1] === next[1] ? current : next))
  }, [runWidth, startWidth, width])

  useLayoutEffect(place, [place])

  const panBy = useCallback(
    (dx: number) => {
      scrollRef.current += dx
      place()
    },
    [place],
  )
  const view = useCallback(
    (): View => ({ zoom, scrollX: scrollRef.current, width: labelWidth + width, labelWidth }),
    [zoom, width, labelWidth],
  )

  useZoomWheel(viewport, { view, panBy, setZoom, scrollRef })

  return { viewport, strip, range, view, panBy, stripWidth: runWidth + width }
}

type WheelArgs = {
  view: () => View
  panBy: (dx: number) => void
  setZoom: (zoom: number) => void
  scrollRef: { current: number }
}

/** As v1: Ctrl + wheel zooms around the pointer, any other wheel pans (a sideways scroll as it comes). */
function useZoomWheel(target: { current: HTMLDivElement | null }, args: WheelArgs) {
  const { view, panBy, setZoom, scrollRef } = args
  useEffect(() => {
    const element = target.current
    if (element === null) {
      return
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      if (!event.ctrlKey) {
        const dx = event.deltaX !== 0 ? event.deltaX : event.deltaY * WHEEL_PAN
        panBy(dx / screenScale(element))
        return
      }
      const current = view()
      const scale = screenScale(element)
      const x = (event.clientX - element.getBoundingClientRect().left) / scale + current.labelWidth
      const frame = frameAt(current, x)
      const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current.zoom * factor))
      scrollRef.current = frame * next - (x - current.labelWidth)
      setZoom(next)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [target, view, panBy, setZoom, scrollRef])
}
