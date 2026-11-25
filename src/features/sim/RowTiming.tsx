import { clock, gameFrame, type SimCast } from '@/lib/simTypes'
import { endedText, frames } from './simFormat'

/** A row's time (game time, the real frame under it), length and what ended it. */
export function RowTiming({ casts, stops }: { casts: SimCast[]; stops: [number, number][] }) {
  const first = casts[0]
  const last = casts.at(-1)
  return (
    <>
      <div className={first === undefined ? 'rot-td rot-col-time dim' : 'rot-td rot-col-time'}>
        <span className="time-secs">{first === undefined ? '—' : clock(gameFrame(first.start, stops))}</span>
        {first !== undefined && <span className="time-frames">{frames(first.start)}f</span>}
      </div>
      <div className="rot-td rot-col-length">
        {first === undefined || last === undefined ? '—' : `${frames(last.end - first.start)}f`}
      </div>
      <div className="rot-td rot-col-ended">{endedText(casts)}</div>
    </>
  )
}
