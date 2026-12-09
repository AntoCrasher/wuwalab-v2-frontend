/** a run is one pass over its rows */
export type PassKind = 'single'

/** Where a run stands (`/api/engine/run`'s progress line): rows are the page's, from 0 */
export type RunProgress = {
  calculation: number
  rows: number
  kind: PassKind
  pass: number
  row: number
  frames: number
}

/** What a run took: its calculations, passes by kind, frames simulated and the time of each phase. */
export type RunWork = {
  calculations: number
  passes: Record<PassKind, number>
  frames: number
  phases: { name: string; ms: number }[]
}

/** When a progress line came in and the frames it carried: the pass's speed is counted between two of them. */
export type RunMark = { at: number; frames: number }

/** A run under way: its last progress line, the phase after the passes it is in, and when it was sent. */
export type RunPosition = {
  progress: RunProgress | null
  phase: string | null
  startedAt: number
  /** the first progress line and the last one; null before any */
  first: RunMark | null
  last: RunMark | null
}

/** How fast frames are simulated: milliseconds a frame and frames a second; null with nothing to count yet. */
export function frameRate(frames: number, ms: number): string | null {
  if (frames <= 0 || ms <= 0) {
    return null
  }
  const fps = Math.round((frames / ms) * 1000).toLocaleString('en-US')
  return `${(ms / frames).toFixed(2)} ms/frame · ${fps} fps`
}

export type RunLine<T> = { progress: RunProgress } | { phase: string } | { result: T } | { error: string }

const KEYS = ['progress', 'phase', 'result', 'error']

/** One line of the run's streamed answer; a line of no known kind is the server's fault and thrown. */
export function runLine<T>(line: unknown): RunLine<T> {
  if (typeof line === 'object' && line !== null && KEYS.some((key) => key in line)) {
    return line as RunLine<T>
  }
  throw new Error('The run answered a line the page does not know')
}

export type PositionStore = {
  get: () => RunPosition | null
  set: (next: RunPosition | null) => void
  subscribe: (listener: () => void) => () => void
}

/** The running run's position, kept outside the page's state: only what shows it is drawn again on each line. */
export function positionStore(): PositionStore {
  let current: RunPosition | null = null
  const listeners = new Set<() => void>()
  return {
    get: () => current,
    set: (next) => {
      current = next
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

/** The pass's speed between its first progress line and its last: the frames stepped alone, no loading or saving. */
export function passRate(position: RunPosition | null): string | null {
  const { first, last } = position ?? { first: null, last: null }
  return first === null || last === null ? null : frameRate(last.frames - first.frames, last.at - first.at)
}
