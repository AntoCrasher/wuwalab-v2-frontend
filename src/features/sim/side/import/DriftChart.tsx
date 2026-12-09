import type { RowTiming } from './rowTiming'

const WIDTH = 400
const HEIGHT = 90
const PAD = 6

/** The drift over the run as a line, the recording as the middle line: above it the sim is late, under it early. */
export function DriftChart({ timing }: { timing: RowTiming[] }) {
  const most = Math.max(1, ...timing.map((one) => Math.abs(one.drift)))
  const last = Math.max(1, timing.length - 1)
  const x = (at: number) => PAD + (at / last) * (WIDTH - 2 * PAD)
  const y = (drift: number) => HEIGHT / 2 - (drift / most) * (HEIGHT / 2 - PAD)
  const points = timing.map((one, at) => `${x(at).toFixed(1)},${y(one.drift).toFixed(1)}`).join(' ')
  return (
    <div className="import-chart">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Drift from the recording over the run">
        <line className="import-chart-zero" x1={PAD} x2={WIDTH - PAD} y1={HEIGHT / 2} y2={HEIGHT / 2} />
        <polyline className="import-chart-line" points={points} />
      </svg>
      <span className="import-chart-top">+{most.toFixed(1)}f late</span>
      <span className="import-chart-bottom">−{most.toFixed(1)}f early</span>
    </div>
  )
}
