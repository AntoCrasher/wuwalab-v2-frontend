import { clock, gameFrame, type SimCast } from '@/lib/sim/simTypes'
import { frames } from '../simFormat'

/** A row's time (on the game clock, which time stops hold: the clock, then its frame under it), and length. */
export function RowTiming({ casts, stops }: { casts: SimCast[]; stops: [number, number][] }) {
  const first = casts[0]
  const last = casts.at(-1)
  const at = first === undefined ? null : gameFrame(first.start, stops)
  return (
    <>
      <div className={at === null ? 'rot-td rot-col-time dim' : 'rot-td rot-col-time'}>
        <span className="time-secs">{at === null ? '—' : clock(at)}</span>
        {at !== null && <span className="time-frames">{frames(at)}f</span>}
      </div>
      <div className="rot-td rot-col-length">
        {first === undefined || last === undefined ? '—' : `${frames(last.end - first.start)}f`}
      </div>
    </>
  )
}
