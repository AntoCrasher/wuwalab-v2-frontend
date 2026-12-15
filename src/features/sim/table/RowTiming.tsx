import { useContext } from 'react'
import { gameFrame, type SimCast } from '@/lib/sim/simTypes'
import { frames } from '../simFormat'
import { TimeTextContext } from './timeText'

/** A row's time (on the game clock, which time stops hold: the clock, then its frame under it), and length. */
export function RowTiming({
  casts,
  stops,
  start,
}: {
  casts: SimCast[]
  stops: [number, number][]
  /** where a row with no cast starts (its input) */
  start: number | null
}) {
  const timeText = useContext(TimeTextContext)
  const first = casts[0]
  const last = casts.at(-1)
  const from = first?.start ?? start
  const at = from === null ? null : gameFrame(from, stops)
  const text = at === null ? null : timeText(at)
  return (
    <>
      <div className={text === null ? 'rot-td rot-col-time dim' : 'rot-td rot-col-time'}>
        <span className="time-secs">{text?.time ?? '—'}</span>
        {text !== null && <span className="time-frames">{text.frames}</span>}
      </div>
      <div className="rot-td rot-col-length">
        {first === undefined || last === undefined ? '—' : `${frames(last.end - first.start)}f`}
      </div>
    </>
  )
}
