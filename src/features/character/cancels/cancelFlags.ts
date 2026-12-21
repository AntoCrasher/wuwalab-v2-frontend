import type { CancelFlags } from '@/lib/frameTypes'

/**
 * v1's cancel flags, without CoSwap and Mid-air (the engine plays swaps by the game's rules and knows the air), and
 * where the default cancel's minimum counts from.
 */
export const CANCEL_FLAGS: [keyof CancelFlags, string, string][] = [
  ['cancel', 'Cancel', 'Cancel allowed'],
  ['iCancel', 'iCancel', 'Instant cancel allowed'],
  ['dash', 'Dash', 'Dash cancel allowed'],
  ['iDash', 'iDash', 'Instant dash cancel allowed'],
  ['jump', 'Jump', 'Jump cancel allowed'],
  ['iJump', 'iJump', 'Instant jump cancel allowed'],
  [
    'fromPrevious',
    'Min from prev',
    "The default cancel's minimum counts from the start of the character's previous ability, not from this one's",
  ],
]
