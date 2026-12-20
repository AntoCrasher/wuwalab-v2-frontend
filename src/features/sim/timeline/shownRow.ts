import { useCallback, useEffect, useRef, useState } from 'react'
import type { View } from '@/lib/sim/simLayout'
import type { SimTimeline } from '@/lib/sim/simTypes'

const EVENT = 'sim:show-row'
/** how long the timeline keeps the row outlined (v1's row pulse) */
const SHOWN_MS = 800
/** the pan to a row takes this long, however far it is */
const PAN_MS = 350
/** on v1's curve: cubic-bezier(0.35, 0.05, 0.05, 1) */
const CURVE = [0.35, 0.05, 0.05, 1] as const

/** Asks the timeline to bring a row (its index) into view and outline it, as v1's click on a row number. */
export function showRowOnTimeline(row: number) {
  window.dispatchEvent(new CustomEvent<number>(EVENT, { detail: row }))
}

/** The row last asked for, while it is outlined; `onShow` runs once for each ask (the pan to it). */
export function useShownRow(onShow: (row: number) => void): number | null {
  const [row, setRow] = useState<number | null>(null)
  useEffect(() => {
    let timer = 0
    const show = (event: Event) => {
      const asked = (event as CustomEvent<number>).detail
      onShow(asked)
      setRow(asked)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setRow(null), SHOWN_MS)
    }
    window.addEventListener(EVENT, show)
    return () => {
      window.removeEventListener(EVENT, show)
      window.clearTimeout(timer)
    }
  }, [onShow])
  return row
}

/** A CSS cubic-bezier timing function's eased progress at time fraction x (v1's timelineEasing.js). */
function eased(x: number): number {
  const [x1, y1, x2, y2] = CURVE
  const at = (t: number, a: number, b: number) =>
    3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t
  let low = 0
  let high = 1
  let t = x
  for (let turn = 0; turn < 24; turn++) {
    t = (low + high) / 2
    if (at(t, x1, x2) < x) {
      low = t
    } else {
      high = t
    }
  }
  return x <= 0 ? 0 : x >= 1 ? 1 : at(t, y1, y2)
}

type Strip = { view: () => View; panBy: (dx: number) => void }

/** Eases the view to a row's cast, its start in the middle, as v1; a newer ask, the wheel or a press takes over. */
export function useRowPan(timeline: SimTimeline, { view, panBy }: Strip) {
  const running = useRef<object | null>(null)
  return useCallback(
    (row: number) => {
      const cast = timeline.casts.find((one) => one.row === row)
      if (cast === undefined) {
        return
      }
      const { zoom, scrollX, width, labelWidth } = view()
      const distance = cast.start * zoom - scrollX - (width - labelWidth) / 2
      const duration = distance === 0 ? 0 : PAN_MS
      const token = {}
      running.current = token
      const stop = () => {
        running.current = running.current === token ? null : running.current
      }
      window.addEventListener('wheel', stop, { once: true, capture: true })
      window.addEventListener('mousedown', stop, { once: true, capture: true })
      const start = performance.now()
      let done = 0
      const step = (now: number) => {
        if (running.current !== token) {
          return
        }
        const t = duration > 0 ? Math.min(1, (now - start) / duration) : 1
        const next = distance * eased(t)
        panBy(next - done)
        done = next
        if (t < 1) {
          requestAnimationFrame(step)
        }
      }
      requestAnimationFrame(step)
    },
    [timeline, view, panBy],
  )
}
