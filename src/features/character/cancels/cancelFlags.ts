import type { CancelFlags } from '@/lib/frameTypes'

/** v1's cancel flags, without CoSwap and Mid-air (the engine plays swaps by the game's rules and knows the air). */
export const CANCEL_FLAGS: [keyof CancelFlags, string, string][] = [
  ['cancel', 'Cancel', 'Cancel allowed'],
  ['iCancel', 'iCancel', 'Instant cancel allowed'],
  ['dash', 'Dash', 'Dash cancel allowed'],
  ['iDash', 'iDash', 'Instant dash cancel allowed'],
  ['jump', 'Jump', 'Jump cancel allowed'],
  ['iJump', 'iJump', 'Instant jump cancel allowed'],
]
