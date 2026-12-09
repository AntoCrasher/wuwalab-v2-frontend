import type { SimTimeline } from '@/lib/sim/simTypes'

/** Where the sim's run stands: none yet, under way (the last timeline still drawn), failed, or drawn. */
export type RunState =
  | { state: 'idle' }
  | { state: 'running'; last: SimTimeline | null }
  | { state: 'error'; message: string }
  // `rate`: the pass's speed as its progress lines gave it (`passRate`); null: too few lines (a run resumed late)
  | { state: 'done'; timeline: SimTimeline; totalMs: number; rate: string | null }
