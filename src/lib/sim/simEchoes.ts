/** What the Q press casts for the echo (PhantomSkill.SkillGroupId): a transform, a summon, or its own skill */
export type EchoKind = 'transform' | 'summon' | 'own_skill'

/** what every row of an echo is named with, before its skill's name (the backend's `EchoAbilities::PREFIX`) */
export const ECHO_PREFIX = 'Echo: '

/**
 * One of an echo's skills as the echo admin lists it: its Q press (`q`), its body's first skill (`body`), a later
 * stage (`stage`, numbered from 2) or a body skill no row plays (`other`).
 */
export type EchoSkill = {
  skill: number
  role: 'q' | 'body' | 'stage' | 'other'
  stage: number | null
  /** the sim's skill dropdown offers it */
  row: boolean
  /** the name given to it, without the prefix; null: unnamed */
  name: string | null
  /** what it is called until named */
  unnamed: string
  /** its row name: the prefix and its name */
  label: string
}

/** An imported echo as `/api/engine/echoes` gives it. */
export type SimEcho = {
  id: number
  /** switched on in the echo editor; off: hidden from the sim's picker and the Echoes page, as if not imported */
  enabled: boolean
  /** its Q plays beside the skill before it (its skill is not in the main group): a summon, or an own skill like
   *  Hecate's; it holds no swap frame and its CancelF is the frame its Q is pressed on */
  beside: boolean
  name: string
  gameName: string
  /** the game's texture names of its small icon and its wide card art; null: not exported */
  headIcon?: string | null
  cardArt?: string | null
  /** its color (#rrggbb, v1's to start with); null: none set */
  color: string | null
  kind: EchoKind
  /** the character-side skill the Q press casts */
  skill: number
  /** seconds */
  cooldown: number
  airCast: boolean
  /** the echo body's first skill; null: no body */
  bodySkill: number | null
  snapshot: string
  /** the row names it adds to its character: its Q, then its body's later stages in order */
  rows: string[]
  /** each of those rows' id, what a sim row holds (its Q's skill, then the stages' skills) */
  rowIds: number[]
  /** its Q press, then each skill of its body */
  skills: EchoSkill[]
}

export const ECHO_KIND_LABELS: Record<EchoKind, string> = {
  transform: 'Transform',
  summon: 'Summon',
  own_skill: 'Own skill',
}

/**
 * A character's rows after its main echo changes. The old echo's Q row casts the new one only when both play
 * beside the skill before them (`beside`: a summon, Hecate) or neither does: such a Q plays beside the skill before it and a transform takes the character over, so a rotation
 * built around one does not hold for the other (Anton, 2026-11-29). Every other row of the old echo keeps its id, as
 * v1 does: the run stops there with a row error, and changing the echo back makes it valid again.
 */
export function rowsForEcho<Row extends { character: number; ability: number | string | null }>(
  rows: Row[],
  character: number,
  from: SimEcho | undefined,
  to: SimEcho | undefined,
): Row[] {
  if (from === undefined) {
    return rows
  }
  return rows.map((row) => {
    const at =
      row.character === character && typeof row.ability === 'number' ? from.rowIds.indexOf(row.ability) : -1
    const alike = to !== undefined && to.beside === from.beside
    const renamed = at === 0 && alike ? to.rowIds[0] : undefined
    return renamed === undefined ? row : { ...row, ability: renamed }
  })
}
