import { SIXTY } from '@/lib/sim/simTypes'

/** A frame as the cards write it: 617f, 342.5f (no .0 on a whole frame). */
export function frameText(frame: number): string {
  return `${Number(frame.toFixed(1))}f`
}

export function secondsText(frame: number): string {
  return `${(frame / SIXTY).toFixed(2)}s`
}

/** One moment: f617 · 10.28s. */
export function atText(frame: number): string {
  return `f${Number(frame.toFixed(1))} · ${secondsText(frame)}`
}

/** A stretch: f617–645 · 10.28–10.75s, one frame alone without the dash. */
export function spanText(first: number, last: number): string {
  if (last - first < 0.05) {
    return atText(first)
  }
  const frame = (value: number) => Number(value.toFixed(1))
  const seconds = (value: number) => (value / SIXTY).toFixed(2)
  return `f${frame(first)}–${frame(last)} · ${seconds(first)}–${seconds(last)}s`
}
