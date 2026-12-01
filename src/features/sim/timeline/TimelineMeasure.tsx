import { SIXTY } from '@/lib/sim/simTypes'
import type { Measure } from './useMeasure'
import './timelineMeasure.css'

const trim = (value: number) => String(Number(value.toFixed(2)))

/**
 * The measured stretch as text: its time, its length in 60 fps frames and, when the run steps at another rate, in
 * the run's own frames too.
 */
function lengthText(frames: number, fps: number): string {
  const seconds = `${(frames / SIXTY).toFixed(3)}s`
  if (fps === SIXTY) {
    return `${seconds} · ${trim(frames)}f`
  }
  return `${seconds} · ${trim(frames)}f (60 fps) · ${trim((frames * fps) / SIXTY)}f (${fps} fps)`
}

/**
 * The timeline's measurement (Ctrl + drag), on the strip so it moves with the lanes: a band between the two frames
 * with a line on each, and over it the length and the two frames.
 */
export function TimelineMeasure({ measure, zoom, fps }: { measure: Measure; zoom: number; fps: number }) {
  const first = Math.min(measure.from, measure.to)
  const last = Math.max(measure.from, measure.to)
  return (
    <div className="sim-measure" style={{ left: first * zoom, width: (last - first) * zoom }}>
      <div className="sim-measure-label">
        <span className="sim-measure-length">{lengthText(last - first, fps)}</span>
        <span className="sim-measure-ends">
          f{trim(first)} → f{trim(last)}
        </span>
      </div>
    </div>
  )
}
