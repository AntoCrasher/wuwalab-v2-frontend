/**
 * The player's timing (60 fps frames): the allowance after an ability's earliest swap / cancel and the soonest one
 * lands (v1's timing settings), and how long a
 * row waits for its skill's cooldown before it is an error.
 */
/** The kinds of wait the reaction time splits into, in the order the settings and the link list them. */
export const REACTION_KINDS = ['cooldown', 'swapIn', 'state', 'jump', 'release', 'echo'] as const

export type ReactionKind = (typeof REACTION_KINDS)[number]

export type Reactions = Partial<Record<ReactionKind, number>>

export type Timing = {
  cancel: { allowance: number; minimum: number }
  swap: { allowance: number; minimum: number }
  cooldownWindow: number
  /** frames the player takes to press again after waiting on the character's state (landing, the attack before allowing it) */
  reaction: number
  /** the reaction time of one kind of wait, where it is set apart from `reaction`; a kind left out follows it */
  reactions?: Reactions
  /** the connection's round trip in ms: what goes through the server (orders on the enemy, damage answers) waits for it */
  roundTrip: number
  /** v1's start settings: whether every character starts with a full Resonance Energy bar, a full Concerto bar */
  start: { energy: boolean; concerto: boolean }
  /** real frames the round runs on once its 2:00 of game time are up (v1's overtime, 0-120); a time stop spends them */
  overtime: number
  /** the rotation's start buffs (catalog keys like `matrix-role:1506`): on from frame 0 */
  startBuffs: string[]
}

export const DEFAULT_TIMING: Timing = {
  cancel: { allowance: 5, minimum: 15 },
  swap: { allowance: 5, minimum: 15 },
  cooldownWindow: 120,
  reaction: 5,
  // a live run's measured round trip (2026-11-30: the server's echo 67-114 ms after the request, mean 79)
  roundTrip: 50,
  start: { energy: true, concerto: false },
  overtime: 0,
  startBuffs: [],
}
