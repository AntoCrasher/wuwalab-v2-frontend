const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

const MILLION = 1e6

export const damageText = (value: number) => whole.format(value)

/** a headline figure: millions to two places past the first million (v1's DPR) */
export const bigText = (value: number) =>
  value >= MILLION ? `${(value / MILLION).toFixed(2)}M` : whole.format(value)

export const shareText = (share: number) => `${(share * 100).toFixed(1)}%`

/** game frames as seconds */
export const secondsText = (frames: number) => `${(frames / 60).toFixed(2)}s`

/** the round's length in game frames: 2:00 */
export const ROUND_FRAMES = 7200

/**
 * What the round's length says beyond its time: the overtime it ran on for, or that its rows end before 2:00 (a run
 * from before the round had an end says nothing).
 */
export function roundNote(result: {
  durationFrames: number
  overtimeFrames?: number
  complete?: boolean
}): string | null {
  if ((result.overtimeFrames ?? 0) > 0) {
    return `+${whole.format(result.overtimeFrames ?? 0)}f overtime`
  }
  return result.complete === false ? `Short: ends at ${secondsText(result.durationFrames)}` : null
}

export const framesText = (frames: number) => `(${whole.format(frames)}f)`
