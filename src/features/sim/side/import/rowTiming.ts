import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'

/** An imported row against its recording: where the run put it, and how far that is from the recorded frame. */
export type RowTiming = {
  row: number
  recorded: number
  sim: number
  /** sim minus recorded: over 0 is late */
  drift: number
  /** how much of the drift this row added over the imported row before it */
  own: number
}

/** Each imported row that the run played, in order, with its drift from the recording. */
export function timingOf(rows: SimRow[], timeline: SimTimeline | null): RowTiming[] {
  const starts = new Map<number, number>()
  timeline?.casts.forEach((cast) => {
    const known = starts.get(cast.row)
    starts.set(cast.row, known === undefined ? cast.start : Math.min(known, cast.start))
  })
  const out: RowTiming[] = []
  rows.forEach((row, index) => {
    const recorded = row.recorded ?? null
    const sim = starts.get(index)
    if (recorded === null || sim === undefined) {
      return
    }
    const drift = sim - recorded
    out.push({ row: index, recorded, sim, drift, own: drift - (out[out.length - 1]?.drift ?? 0) })
  })
  return out
}
