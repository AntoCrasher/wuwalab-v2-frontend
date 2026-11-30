const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

const MILLION = 1e6

export const damageText = (value: number) => whole.format(value)

/** a headline figure: millions to two places past the first million (v1's DPR) */
export const bigText = (value: number) =>
  value >= MILLION ? `${(value / MILLION).toFixed(2)}M` : whole.format(value)

export const shareText = (share: number) => `${(share * 100).toFixed(1)}%`

/** game frames as seconds */
export const secondsText = (frames: number) => `${(frames / 60).toFixed(2)}s`

export const framesText = (frames: number) => `(${whole.format(frames)}f)`
