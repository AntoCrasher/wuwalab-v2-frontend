import { whole } from '../rotations/rotationFigures'
import { changeText, framesText, percentText, toneOf } from './changeFormat'
import type { CheckDetail } from './checkDetail'
import { percentOf } from './findings'

const BUILDS = { avg: 'Average build DPS', high: 'High build DPS' }

type Line = { label: string; before: number | null; after: number | null; frames?: boolean }

function linesOf({ before, after, builds }: CheckDetail): Line[] {
  const loop = { label: 'Loop DPS', before: before?.loopDps ?? null, after: after.loopDps }
  return [
    { label: 'Damage', before: before?.totalDamage ?? null, after: after.totalDamage },
    { label: 'DPS', before: before?.dps ?? null, after: after.dps },
    { label: 'Length', before: before?.durationFrames ?? null, after: after.durationFrames, frames: true },
    ...(loop.before === null && loop.after === null ? [] : [loop]),
    ...builds.map((one) => ({
      label: BUILDS[one.kind],
      before: one.before?.dps ?? null,
      after: one.after.dps,
    })),
  ]
}

function Change({ before, after, frames = false }: Line) {
  if (before === null || after === null) {
    return <span className="wl-dim">—</span>
  }
  // a stored figure comes back with fewer decimals than a new one
  if (Math.abs(after - before) < 0.01) {
    return <span className="wl-dim">same</span>
  }
  const change = after - before
  return frames ? (
    <span>{framesText(change)}</span>
  ) : (
    <span className={toneOf(change)}>
      {changeText(change)} <small>{percentText(percentOf(before, after))}</small>
    </span>
  )
}

/** A copy's own figures and its generated builds', stored beside now. */
export function FigureTable({ detail }: { detail: CheckDetail }) {
  return (
    <div className="outdated-grid is-figures">
      <span />
      <span className="outdated-head">Stored</span>
      <span className="outdated-head">Now</span>
      <span className="outdated-head">Change</span>
      {linesOf(detail).map((line) => (
        <div key={line.label} className="outdated-line">
          <span className="outdated-label">{line.label}</span>
          <span className="wl-dim">
            {whole(line.before)}
            {line.frames && 'f'}
          </span>
          <span>
            {whole(line.after)}
            {line.frames && 'f'}
          </span>
          <Change {...line} />
        </div>
      ))}
    </div>
  )
}
