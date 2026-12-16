type RunFile = { timeStops?: { kind?: string; t?: number; endT?: number | null }[] }

const SIXTY = 60

/**
 * A recorded run's local game clock, as the combat tracker's log counts it: a frame of the run (60 fps, real time) to
 * the clock's frame, with every time stop (R) and pause (P) taken out.
 */
export function recordingClock(run: unknown): (frame: number) => number {
  const stops = ((run as RunFile).timeStops ?? []).filter((stop) => stop.kind === 'R' || stop.kind === 'P')
  return (frame) =>
    stops.reduce((clock, { t = 0, endT }) => {
      const end = Math.min(frame, endT === null || endT === undefined ? Infinity : endT * SIXTY)
      return clock - Math.max(0, end - t * SIXTY)
    }, frame)
}
