import { whole } from '../rotations/rotationFigures'
import { characterOf, type Cast } from '../shared/cast'
import { changeText, framesText, toneOf } from './changeFormat'
import { biggestFirst, rowChange, type ChangedRow, type CheckDetail } from './checkDetail'

/** How far it starts from where it did, and its own length's change. */
function timingOf({ before, after, moved }: ChangedRow): string {
  if (before === null) {
    return 'only now'
  }
  if (after === null) {
    return 'not reached now'
  }
  const start = moved ? framesText(after.atFrame - before.atFrame) : ''
  const length = framesText(after.lengthFrames - before.lengthFrames)
  return [start && `starts ${start}`, length && `length ${length}`].filter(Boolean).join(', ')
}

function RowLine({ row, cast }: { row: ChangedRow; cast: Cast }) {
  const character = characterOf(cast, row.character)
  const change = rowChange(row)
  return (
    <div className="outdated-line">
      <span className="wl-mono-dim">{row.row}</span>
      <span className="outdated-skill">
        <b style={{ color: character.color }}>{character.railName}</b> {row.name}
      </span>
      <span className="wl-dim">{whole(row.before?.damage)}</span>
      <span>{whole(row.after?.damage)}</span>
      <span className={change === 0 ? 'wl-dim' : toneOf(change)}>
        {change === 0 ? '—' : changeText(change)}
      </span>
      <span className="wl-dim">{timingOf(row)}</span>
    </div>
  )
}

/** The rows whose damage or own timing changed, the biggest change first. */
export function ChangedRows({ detail, cast }: { detail: CheckDetail; cast: Cast }) {
  return (
    <>
      <span className="lookup-rows-label">
        {detail.rows.length} of {detail.rowCount} rows changed
      </span>
      {detail.rows.length > 0 && (
        <div className="outdated-grid is-rows">
          {biggestFirst(detail.rows).map((row) => (
            <RowLine key={row.row} row={row} cast={cast} />
          ))}
        </div>
      )}
    </>
  )
}
