import { useMemo } from 'react'
import { DEFAULT_TIMING, REACTION_KINDS, type Reactions, type Timing } from '@/lib/sim/timing'

const TIMING_KEYS = ['ca', 'cm', 'sa', 'sm', 'cw', 'rt', 'ping', 'se', 'sc', 'ot', 'bf', 'rx'] as const

/** The set reaction kinds from the link's `rx`: one value per kind, `;` between, empty where it follows `rt`. */
function reactionsOf(text: string | undefined): Reactions {
  const parts = (text ?? '').split(';')
  return Object.fromEntries(
    REACTION_KINDS.flatMap((kind, index) => {
      const part = parts[index] ?? ''
      return part === '' ? [] : [[kind, Number(part)]]
    }),
  )
}

/** `rx` for the set reaction kinds; empty when every kind follows the reaction time. */
function reactionsText(reactions: Reactions): string {
  return REACTION_KINDS.map((kind) => reactions[kind] ?? '')
    .join(';')
    .replace(/;+$/, '')
}

/**
 * The timing settings from the link's `ca` / `cm` (cancel), `sa` / `sm` (swap), `cw` (cooldown
 * window), `rt` (reaction time) and `rx` (its kinds set apart) text, the defaults where left out.
 */
function timingOf(text: string): Timing {
  const [ca, cm, sa, sm, cw, rt, ping, se, sc, ot, bf, rx] = text.split(',')
  const read = (value: string | undefined, fallback: number) =>
    value === undefined || value === '' ? fallback : Number(value)
  const { cancel, swap } = DEFAULT_TIMING
  return {
    cancel: { allowance: read(ca, cancel.allowance), minimum: read(cm, cancel.minimum) },
    swap: { allowance: read(sa, swap.allowance), minimum: read(sm, swap.minimum) },
    cooldownWindow: read(cw, DEFAULT_TIMING.cooldownWindow),
    reaction: read(rt, DEFAULT_TIMING.reaction),
    reactions: reactionsOf(rx),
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
  reactions = {},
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
    rx: reactionsText(reactions),
  }
}
