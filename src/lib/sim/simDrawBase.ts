import type { RunWindow } from './simLoop'
import type { View } from './simLayout'
import type { SimTimeline } from './simTypes'

/** What every timeline layer draws with: the canvas, the run, the view, the colors. */
export type Palette = {
  bg: string
  surface: string
  border: string
  borderLight: string
  text: string
  muted: string
  dim: string
  green: string
  yellow: string
  red: string
  pink: string
  cyan: string
  /** the LAND ROLL tag's */
  landRoll: string
  /** the JCC chip's */
  jcc: string
  purple: string
  character: string
}

/**
 * What the lanes highlight: the hovered row, the hits the hover card counts (`hitKey`), and the no-swap windows when
 * the dock shows them.
 */
export type Focus = { hoverRow: number | null; hits: ReadonlySet<string>; noSwap: boolean }

/** The stretches marked on the lanes: the loop while its markers show, and the selected rows; null: none. */
export type Marks = { loop: RunWindow | null; selection: RunWindow | null }

export type Scene = {
  ctx: CanvasRenderingContext2D
  timeline: SimTimeline
  view: View
  p: Palette
  focus: Focus
  marks: Marks
}

// v1 timeline.js: BAR_INSET 6, MIN_BAR_PX 5
export const INSET = 6
export const MIN_BAR_PX = 5

export function alpha(hex: string, value: number): string {
  const n = Number.parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${value})`
}
