const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export const damageText = (value: number) => whole.format(value)

export const shareText = (share: number) => `${(share * 100).toFixed(1)}%`

/** game frames as v1 shows a time: seconds, the frames beside */
export const timeText = (frames: number) => `${(frames / 60).toFixed(2)}s (${whole.format(frames)}f)`
