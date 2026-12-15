import { useMemo } from 'react'

/**
 * The player's timing (60 fps frames): the allowance after an ability's earliest swap / cancel and the soonest one
 * lands (v1's timing settings), and how long a
 * row waits for its skill's cooldown before it is an error.
 */
export type Timing = {
  cancel: { allowance: number; minimum: number }
  swap: { allowance: number; minimum: number }
  cooldownWindow: number
  /** frames the player takes to press again after waiting on the character's state (landing, the attack before allowing it) */
  reaction: number
  /** the connection's round trip in ms: what goes through the server (orders on the enemy, damage answers) waits for it */
  roundTrip: number
  /** v1's start settings: whether every character starts with a full Resonance Energy bar, a full Concerto bar */
  start: { energy: boolean; concerto: boolean }
  /** real frames the round runs on once its 2:00 of game time are up (v1's overtime, 0-120); a time stop spends them */
  overtime: number
  /** the rotation's start buffs (catalog keys like `matrix-role:1506`): on from frame 0 */
  startBuffs: string[]
}
const DEFAULT_TIMING: Timing = {
  cancel: { allowance: 5, minimum: 15 },
  swap: { allowance: 5, minimum: 15 },
  cooldownWindow: 120,
  reaction: 5,
  // a live run's measured round trip (2026-11-30: the server's echo 67-114 ms after the request, mean 79)
  roundTrip: 80,
  start: { energy: true, concerto: false },
  overtime: 0,
  startBuffs: [],
}

const TIMING_KEYS = ['ca', 'cm', 'sa', 'sm', 'cw', 'rt', 'ping', 'se', 'sc', 'ot', 'bf'] as const

/**
 * The timing settings from the link's `ca` / `cm` (cancel), `sa` / `sm` (swap), `cw` (cooldown
 * window) and `rt` (reaction time) text, the defaults where left out.
 */
function timingOf(text: string): Timing {
  const [ca, cm, sa, sm, cw, rt, ping, se, sc, ot, bf] = text.split(',')
  const read = (value: string | undefined, fallback: number) =>
    value === undefined || value === '' ? fallback : Number(value)
  const { cancel, swap } = DEFAULT_TIMING
  return {
    cancel: { allowance: read(ca, cancel.allowance), minimum: read(cm, cancel.minimum) },
    swap: { allowance: read(sa, swap.allowance), minimum: read(sm, swap.minimum) },
    cooldownWindow: read(cw, DEFAULT_TIMING.cooldownWindow),
    reaction: read(rt, DEFAULT_TIMING.reaction),
    roundTrip: read(ping, DEFAULT_TIMING.roundTrip),
    start: {
      energy: read(se, Number(DEFAULT_TIMING.start.energy)) !== 0,
      concerto: read(sc, Number(DEFAULT_TIMING.start.concerto)) !== 0,
    },
    overtime: read(ot, DEFAULT_TIMING.overtime),
    startBuffs: bf === undefined || bf === '' ? [] : bf.split(';'),
  }
}

export function useTiming(params: URLSearchParams): Timing {
  const text = TIMING_KEYS.map((key) => params.get(key) ?? '').join(',')
  return useMemo(() => timingOf(text), [text])
}

export function timingParams({
  cancel,
  swap,
  cooldownWindow,
  reaction,
  roundTrip,
  // a rotation saved before the start settings has none: the defaults
  start = DEFAULT_TIMING.start,
  // a rotation saved before the overtime has none: 0
  overtime = DEFAULT_TIMING.overtime,
  startBuffs = [],
}: Timing): Record<string, string> {
  return {
    ca: String(cancel.allowance),
    cm: String(cancel.minimum),
    sa: String(swap.allowance),
    sm: String(swap.minimum),
    cw: String(cooldownWindow),
    rt: String(reaction),
    ping: String(roundTrip),
    se: start.energy ? '1' : '0',
    sc: start.concerto ? '1' : '0',
    ot: String(overtime),
    bf: startBuffs.join(';'),
  }
}
