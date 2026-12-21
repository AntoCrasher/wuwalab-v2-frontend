/**
 * One ability's frame data snapshot (GET /api/characters/{id}/frames): the ability played alone on the engine, in
 * 60 fps frames from its cast. Damage facts are the damage row's, in the game's units; mv in percent.
 */
export type FrameHit = {
  at: number
  /** the frame the hit's bullet chain was spawned by the cast: from there a cancel no longer loses it */
  commit: number | null
  bullet: number | null
  sub: string | null
  damage: number
  known: boolean
  mv?: number | null
  /** the flat amount a flat-formula row adds beside its rate (an echo's 48.00%+96) */
  flat?: number
  type?: number
  subTypes?: number[]
  element?: number
  scaling?: number
  concerto?: number | null
  energy?: number | null
  offTune?: number | null
  toughness?: number | null
  specialEnergy?: (number | null)[]
  /** the bullet's touch number within one cast of the ability: what switches the hit off by hand */
  touch?: number | null
  /** false: switched off by hand (only the admin pages list it) */
  lands?: boolean
  /** the admin pages: the JCC window its hitlag gives (`HitJcc`); null: none */
  jcc?: HitJcc | null
  /** the admin pages: the hit a swap with no typed frame waits for */
  swapAfter?: boolean
  /** the admin pages: a touch with hitlag and no damage, listed for its JCC window alone */
  noDamage?: boolean
}

/** A hit's JCC window: its length, where it is (60 fps frames from the cast's start), and whether it is on. */
export type HitJcc = {
  frames: number
  spans?: [number, number][]
  on: boolean
  /** the bullets the move fires in this hit's place on another branch: its switch is theirs too */
  covers?: number[]
  /** such bullets its switch does not reach: their hitstop or timing differs, or they have no row */
  notCovered?: { bullet: number; why: 'hitstop' | 'timing' | 'missing' }[]
}

export type FrameEvent = { at: number; kind: string; detail: string }

export type FrameSummary = {
  hits: number
  chains: [number, number][]
  endSkill: number | null
  end: number | null
  /** the frame the next attack picked on /admin/abilities began; none picked: null */
  next?: number | null
  /** priority changes: at, value */
  priority: [number, number][]
  noSwap: [number, number][]
  timeStops: [number, number][]
  motionStops: [number, number][]
  /** frames the time scale took from the animation */
  hitlag: number
  /** where the time scale held below 1 (hitstop, a motion stop's freeze), touching spans joined */
  hitlagSpans?: [number, number][]
  /** the earliest cancel that loses no hit: the latest hit commit, 0 with no hits */
  cancel?: number
  /** a jump's input lock off: where the next row can come out (its Frames) */
  release?: number | null
}

/**
 * What the run added outside its hits (instant buffs; an Outro's Concerto clear), in the game's units; forte 1-5, and
 * each gauge's steps in order: the frame from the cast, whether a buff set the gauge (an override) or added to it, the
 * amount
 */
export type OnCast = {
  energy: number
  concerto: number
  forte: number[]
  forteSteps?: [number, boolean, number][][]
}

/** How the ability is shown and measured on the character page, set on /admin/abilities */
/**
 * One resource change outside the hits (v1's ability event): a buff the run added at `at` (60 fps from the cast), the
 * resource (energy, concerto, forteN) and amount, `set` when it sets the resource; `source` where it came from (the skill's
 * start, a montage notify, a buff either added; 'Outro' for the Concerto clear), null when unknown
 */
export type FrameChange = {
  at: number
  buff: number | null
  resource: string
  amount: number
  set: boolean
  source: string | null
}

export type AbilityPage = {
  hidden: boolean
  /** a section label in place of its genre's */
  section: string | null
  /** abilities played before it, in order, not measured; null on a variant: the ability's own */
  setup: number[] | null
  /** the next attack: the ability played right after it, whose start is its total frames; none: it plays to its end */
  after?: number | null
  /** the Resonance Chain node its run is played at; null on a variant: the ability's own */
  sequence?: number | null
  /** on the ability: the variants it lists (`[]` none); null: the ones its key gives */
  variants?: string[] | null
}

/** The cancels an ability offers and where its default cancel's minimum counts from, set on /admin/cancels */
export type CancelFlags = {
  cancel: boolean
  iCancel: boolean
  dash: boolean
  iDash: boolean
  jump: boolean
  iJump: boolean
  /** the default cancel's minimum counts from the start of the character's previous ability */
  fromPrevious: boolean
}

export type AbilityFrames = {
  abilityId: number
  skillId: number
  name: string
  genre: number
  castBy: string
  group: number
  startPriority: number
  /** the variant this entry was played as (`hold`, `spread`, `photo1` ...); none: the ability's plain cast */
  variant?: string
  /** on the plain entry: a row always plays one of its variants, so only those are listed */
  variantRequired?: boolean
  /** on /admin/abilities: why this variant could not be played */
  failed?: string | null
  /** why the picked next attack never started: the ability then has its data as played alone */
  nextError?: string | null
  /** a swap-in version another ability names: listed under that ability, as in the sim */
  linked?: boolean
  /** the skill's CDTime in seconds, 0 when none */
  cooldown: number
  page?: AbilityPage
  /** on /admin/cancels */
  cancels?: CancelFlags
  error?: string
  onCast?: OnCast
  summary?: FrameSummary
  events?: FrameEvent[]
  hits?: FrameHit[]
  /** the admin pages' hits switched off by hand (`withOffHits`); `hits` then holds only the ones that land */
  offHits?: FrameHit[]
  /** the admin pages' touches with a JCC window and no damage (`withOffHits`): no hits, in no count or total */
  touches?: FrameHit[]
  changes?: FrameChange[]
}

/** A Resonance Mode the character's frame data can be played in. */
export type FrameMode = { index: number; id: number; name: string; short: string }

export type CharacterFrames = {
  simulatedAt: string | null
  abilities: AbilityFrames[]
  /** its Resonance Modes; none: the character has no modes */
  modes?: FrameMode[]
  /** the mode this data was played in; null: no modes */
  mode?: number | null
}
