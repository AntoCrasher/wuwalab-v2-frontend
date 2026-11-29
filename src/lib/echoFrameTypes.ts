/**
 * One frame-data entry of an echo as the echo admin sets it up (`/api/admin/echoes/{id}/frame-entries`): one of the
 * echo's skills played once from a set-up state, which the Echoes page lists as a row.
 */
export type EchoFrameEntry = {
  id: number
  /** the skill played: the Q's, or a body stage's */
  skill: number
  /** its name on the page; null: the skill's own */
  label: string | null
  /** cast from the air: the summoner jumps first */
  air: boolean
  /** attributes set on the summoner before the cast, by attribute id (Sentry's capacitor: 68 at 6000) */
  start: Record<string, number>
  /** the echo's skills played before it, in order, not measured */
  after: number[]
  position: number
  simulatedAt: string | null
  /** why its last run failed; null: it ran */
  error: string | null
}

/** What a save sends: the fields that changed. */
export type EchoFrameEdit = Partial<Pick<EchoFrameEntry, 'label' | 'air' | 'start' | 'after' | 'position'>>
