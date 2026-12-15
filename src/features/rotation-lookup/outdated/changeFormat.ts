const MINUS = '−'

const sign = (value: number) => (value > 0 ? '+' : MINUS)

/** "−8.49%"; "<0.01%" for a change too small to write */
export function percentText(percent: number | null): string {
  if (percent === null) {
    return '—'
  }
  const size = Math.abs(percent)
  return size < 0.005 ? `${sign(percent)}<0.01%` : `${sign(percent)}${size.toFixed(2)}%`
}

/** "+1,204", a change under one said as such */
export function changeText(change: number): string {
  const size = Math.abs(change)
  return size < 0.5 ? `${sign(change)}<1` : `${sign(change)}${Math.round(size).toLocaleString('en-US')}`
}

/** a move in frames, to a tenth; '' for none */
export function framesText(frames: number): string {
  const size = Math.round(Math.abs(frames) * 10) / 10
  return size === 0 ? '' : `${sign(frames)}${size}f`
}

export const toneOf = (change: number): string => (change === 0 ? '' : change > 0 ? 'is-up' : 'is-down')

export const stampText = (stamp: string): string =>
  new Date(stamp).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' })
