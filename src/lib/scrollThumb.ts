// theme.css: --site-nav-h, --page-scroll-lane
export const SCROLL_TOP = 61
export const SCROLL_LANE = 10
const MIN_THUMB = 28

export type Axis = 'x' | 'y'

export interface Thumb {
  start: number
  size: number
}

export function thumbFor(viewport: number, total: number, position: number, track: number): Thumb | null {
  const scrollable = total - viewport
  if (scrollable <= 0) return null
  const size = Math.max(MIN_THUMB, (viewport / total) * track)
  return { start: (position / scrollable) * (track - size), size }
}

export function positionFor(viewport: number, total: number, offset: number, track: number): number | null {
  const scrollable = total - viewport
  const size = Math.max(MIN_THUMB, (viewport / total) * track)
  const travel = track - size
  if (travel <= 0 || scrollable <= 0) return null
  return Math.min(1, Math.max(0, offset / travel)) * scrollable
}
