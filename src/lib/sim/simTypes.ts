import type { SimEnergy } from './simEnergy'
import type {
  BuffFormula,
  BuffRequires,
  FormulaValue,
  SimBuffPeriod,
  SimEffectCooldown,
  SimPassiveCooldown,
} from './simBuffTimeTypes'
import type { SimHeal } from './simHeals'
import type { SimStatuses, StatusKind } from './simStatuses'
import type { HitBreakdown } from './simBreakdown'
import type { RowAbility, RowName } from './rowNames'
import type { RunWork } from './runProgress'
import type { DamageType } from './simDamageTypes'
/**
 * A rotation row: the character who casts it, the ability's id (none while none is picked: the run waits for one), and
 * its typed swap and cancel frames (60 fps from its start) for the next row taking over from it, and its cancel type
 * (cancel, icancel, dash, idash, jump, ijump: where the cut lands, a Dash or Jump inserted after it; hold: its key
 * stays down until the cancel frame; spread, snip: its key is tapped once or twice more in the cast). A row for another
 * character than the one on field swaps to them first; an Outro row swaps out with the next row's Intro.
 */
export type SimRow = {
  character: number
  /** the ability's id, Jump, Dash or Dodge (`RowAbility`); null: none picked yet */
  ability: RowAbility | null
  swapFrame: number | null
  cancelFrame: number | null
  cancelType: string | null
  /** the variant of its ability it plays (`spread`, `snip`: its key tapped again in the cast; `hold`: its key kept
   * down, for `cancelFrame` frames); none: the plain one */
  variant?: string | null
  /** on a row its character swaps in for: frames after that swap its key is pressed; none: the run's default */
  afterSwap?: number | null
  /** on a Hold row with a hold length: frames after its key comes up the next row is pressed; none: the reaction */
  afterRelease?: number | null
  /** on a Dodge row: the frame of its dash the perfect dodge takes over on; none: the run's default */
  dodgeAt?: number | null
  /** with a Dash or Jump cancel type: the frame of that Dash / Jump the next row starts at; none: the run's default */
  moveFrame?: number | null
  /** with a Dash cancel type: the Dash's own cancel type (`cancel`); none: the next row waits for its hand-over */
  moveType?: string | null
  /** an imported row: the frame it started on in the recorded run (information only, the run ignores it) */
  recorded?: number | null
  /** an imported row's recorded crit hits; only on a saved rotation's rows, the editor keeps them in the import info */
  recordedHits?: RecordedHit[]
}

/** The Dash or Jump a row's cancel type inserts: the types it can pick, its frames by type, and where it handed over. */
export type RowMove = {
  name: 'Dash' | 'Jump'
  cancels: string[]
  cancelFrames: Record<string, number>
  actual: number | null
}

/** A cooldown group as it stood after one change: when each spent charge is back (frames), and its charges. */
export type CooldownStep = { at: number; back: number[]; charges: number }

/** An ability with a cooldown: its group, the cooldown's seconds and its charges as the game data has them. */
export type CooldownAbility = {
  character: number
  name: string
  skill: number
  group: number
  seconds: number
  charges: number
}

/** One cooldown group of a character over the run (`SimCooldowns`): the skills that spend it and every change. */
export type SimCooldown = { character: number; group: number; skills: number[]; steps: CooldownStep[] }

export type SimCast = {
  row: number
  character: number
  name: string
  skill: number | null
  /** the ability the engine played for the row: the row's own, or the one of the same sim name the game gives there */
  ability?: number | null
  start: number
  end: number
  naturalEnd: number
  ended: string
  chains: [number, number][]
  endSkill: number | null
  priority: [number, number][]
  /** its echo's id when the character's echo body cast it (the echo lane under the character's) */
  echo?: number
  /** its companion entity when a character's companion cast it (a Wraith finishing a cut attack): hits, no bar */
  companion?: string
  /** the game's own trigger cast it, no key or row did (a check with no animation): no bar */
  triggered?: boolean
  /** the count its hits read when it played (Hiyuki's Snowforged Blades spent): the variant the row shows */
  played?: number
  /** the count it began with: a variant asking for more is not offered */
  available?: number
}

/**
 * One hit on the enemy. `sub`: the sub-row it goes under (a side skill's name), null for the row's own hits. `mv`: its
 * damage row's motion value in percent at the timeline's `skillLevel`; `type`: its damage type.
 */
/** A recorded crit hit of an imported row: its damage id, its place among the row's hits with that id, its damage. */
export type RecordedHit = [number, number, number]

export type SimHit = {
  at: number
  bullet: number
  damage: number
  row: number | null
  sub: string | null
  character: number
  /** whose stats computed it (the backend's `HitValues`); absent on an older answer */
  owner?: number | null
  /** `own`: its owner's damage; else Misc's (`status`, `tune`) */
  credit?: string
  /** a negative status's tick or detonation: the status (its sub-type id) and the stacks its damage came from */
  status?: number
  stacks?: number
  /** a buff's own damage (its effect 4 on the enemy, S1's fixed hit): the buff; its `sub` is `buff:<id>` */
  buff?: number
  /** the game-clock frame it landed on: `at` less the time stops before it */
  game?: number
  mv: number | null
  /** the flat amount a flat-formula row adds beside its rate (an echo's 48.00%+96) */
  flat?: number
  type: number | null
  /** its damage (`HitDamage`): the kind (hurt, heal, not modelled), then without and with a crit and their average by the crit rate, and each formula part as `part.<name>` */
  dmg?: { kind: string; plain?: number; crit?: number; average?: number } & Record<
    string,
    number | string | boolean | undefined
  >
  /** the damage block by block (Hit details); absent for a heal and a hit whose formula is not modelled */
  breakdown?: HitBreakdown
}
/** A stretch of one character's time scale below 1 (hitstop). */
/**
 * A landing into the roll (code/input.md "Land roll"), as the engine reports it: the window a jump press was swallowed
 * in, from the frame after the landing until a skill's montage froze the roll (`frozen`), its jump exit opened
 * (`exit`) or the run ended (`open`), and each jump it swallowed; 60 fps frames.
 */
export type SimLandRoll = {
  character: number
  landed: number
  start: number
  end: number
  endsBy: 'frozen' | 'exit' | 'open'
  swallowed: number[]
}

/**
 * The frames of a cast a jump is a jump cancel cancel on (a hitstop holds back the jump's input lock, so the next
 * frame still takes an attack, on the ground): from the first to one engine frame after the last; 60 fps frames.
 * `on`: the hit it comes from is switched on (/admin/abilities); off, a jump there plays in full.
 */
export type SimJccWindow = { character: number; row: number; start: number; end: number; on: boolean }

export type SimScale = { start: number; end: number; value: number; character: number }
export type SimSpanRow = {
  key: string
  label: string
  character: number
  channel: number | null
  spans: [number, number][]
  /** a buff's stack count from each frame on (a tag's row has none) */
  stacks?: [number, number][]
  /** a buff's timer each time it was set (added, refreshed): the frame, and its frames left on the game clock then (null: no timer) */
  timers?: [number, number | null][]
  /** a buff's ongoing rule turning it active or inactive: the frame and its state from then (active before any) */
  active?: [number, boolean][]
  /** a buff's FormationPolicy: 0 its holder's own, 1 shared with the team, 2-3 handed on at a swap, 5 the team's */
  formation?: number
  /** who first gave the holder this buff (a shared copy, a hand-on, the team's or the enemy's) */
  by?: number | null
  /** who made the buff, as the game's own instigator; an older answer has none */
  instigator?: number | null
  /** the buff catalog's effect and stack limit, set on the page (`namedBuffs`) */
  effect?: { text: string; max: number }
  /** the buff catalog's source (Kit, Sequence, ...), set on the page */
  source?: string | null
  /** the buff catalog's category (`cooldown`, `enemy_effect`) */
  category?: string | null
  /** an enemy buff that is no negative status: each change to its stacks, who made it and why */
  changes?: StackChange[]
  /** a negative status: its stack limit from each frame it changes at (a kit can raise the buff row's own) */
  limits?: [number, number][]
  /** set on the page for a buff the catalog files as an enemy effect: its own color */
  effectColor?: string
  /** a buff whose value comes from another stat: how, and its value at each hit it added to */
  formula?: BuffFormula
  values?: FormulaValue[]
  /** the stacks of another buff its effect asks for */
  requires?: BuffRequires
}
/** `by`: the character whose effect did it (an expiry has none) */
export type StackChange = {
  at: number
  kind: StatusKind
  count: number
  before: number
  after: number
  limit: number
  by?: number | null
}
export type SimLogEvent = { frame: number; at: number; kind: string; detail: string; character: number }
export type SimSwap = { at: number; row: number; from: number; to: number }
/**
 * The input a row was played with (60 fps frames): its key (null: no key event names it, the gate alone held it), the
 * event that gave it (press, hold, tap: a press and release together, gate), when the key went down and when it gave.
 */
export type SimInput = {
  row: number
  character: number
  key: string | null
  state: string
  down: number
  /** when the key came up: null, the run places no key press (only a Tune Break's tap has one) */
  up: number | null
  /** a Hold row: the frames its key was down into its cast, time stops left out (the page's clock a typed hold counts in) */
  held?: number
  /** when its key event came in: the press or release (a buffered one before `at`), or where the hold registered */
  fired?: number | null
  at: number
  /**
   * a row the running skill's script cast by itself: the row whose key release gave it. It pressed nothing of its
   * own, so the keyboard shows only that row's stroke
   */
  releaseOf?: number | null
  /** a row the cast before it began with no key event of its own */
  begun?: boolean
  /** a tap into a cast already playing: for a row that starts no cast (a tap row, Swap In) it is the row's start */
  tap?: boolean
}
/**
 * A character on field without control after a swap: `staying` while the GoDown buff keeps it visible (its skill plays
 * on), `dissolve` in the 0.3 s before the hide (still playing; a swap back keeps it).
 */
export type SimField = { character: number; state: 'staying' | 'dissolve'; start: number; end: number }
/** A row that is not what the game would play there (a swap from off field not into its swap-in attack). */
/** `name`: a row's skill its member does not have (the row holds its id), by name */
export type SimError = { row: number; message: string; name?: string }
/**
 * a row note that is not an error; `delay`: the row started later than its checks first let it (a cooldown, a
 * window); `state`: it waited on the character's state (landing, the attack before allowing it), plus the reaction time;
 * `late`: it started after the cast before it opened its chain window; `build`: the Energy Regen it asks of the echoes
 */
export type SimWarning = { row: number; kind: string; message: string }

/** damage by damage type (the backend's `ResultMembers`), biggest first; `crit`: the same hits all critting */
export type SimDamageTypes = { type: number; damage: number; crit: number }[]

/**
 * The run's result, counted from its hits (`RotationResults`): every hit's crit-rate average, each member's the hits it
 * owns, Misc the ones no one cast (a negative status's, a tune's). Each `crit` is the same hits all critting (Avg. crit
 * off). Frames are the game clock's, time stops left out.
 */
export type SimResult = {
  durationFrames: number
  /** game frames past the round's 2:00 that the overtime let it run; the DPS still divides by 2:00 */
  overtimeFrames?: number
  /** whether the game clock reached 2:00: a shorter rotation ends at its last cast */
  complete?: boolean
  realFrames: number
  totalDamage: number
  noCrit: number
  crit: number
  dps: number
  members: {
    character: number
    damage: number
    crit: number
    share: number
    fieldFrames: number
    types: SimDamageTypes
  }[]
  misc: { damage: number; crit: number; share: number; types: SimDamageTypes } | null
}

/** `lifeMax`: -1 is infinite; `genre`: its tier, 0 Normal ... 3 Boss */
export type SimEnemy = {
  id: number
  name: string
  level: number
  element: number | null
  lifeMax: number
  genre: number
  icon: string | null
}

/** `refreshed`: the qualifying hits that restarted its 5 s; `endedBy`: timer, camera, swap, tag, state ... */
export type SimFocus = { character: number; start: number; end: number; endedBy: string; refreshed: number[] }

/** A start buff of the catalog (`/api/engine/start-buffs`): a Matrix enhancement, team buff or boss buff. */
export type StartBuff = {
  key: string
  group: 'matrix-role' | 'matrix-team' | 'matrix-boss'
  name: string
  description: string
  character: number | null
  supported: boolean
  unsupported: string[]
}

export type RowDodge = { frames: number | null; default: number; first: number; last: number }

export type SimTimeline = {
  /** each start buff the run was asked for: whether it went on, and on whom or why not */
  startBuffs?: { key: string; applied: boolean; note: string }[]
  /** the server's time on the run, in ms */
  calcMs?: number
  /** what the run took (`RunWork`) */
  work?: RunWork
  result: SimResult
  /** the key the run is kept under: a stat-only echo change is evaluated with it, no run (`/api/engine/evaluate`) */
  evaluation?: string | null
  fps: number
  end: number
  skillLevel: number
  casts: SimCast[]
  hits: SimHit[]
  scale: SimScale[]
  /** the time stop requests' windows (60 fps frames on the real clock): the game clock stops across each */
  stops: [number, number][]
  /** the absolute time stops' windows (motion stop: everyone else frozen), same clock */
  motionStops: [number, number][]
  /** each character's cooldown groups over the run: charges and when each spent one is back */
  cooldowns?: SimCooldown[]
  /** the team's abilities that have a cooldown, each with its group: one group's abilities share their charges */
  cooldownKit?: CooldownAbility[]
  effectCooldowns?: SimEffectCooldown[]
  buffPeriods?: SimBuffPeriod[]
  passiveCooldowns?: SimPassiveCooldown[]
  swaps: SimSwap[]
  field: SimField[]
  errors: SimError[]
  /** the rows that never started: the round ended first */
  pastEnd?: number[]
  warnings?: SimWarning[]
  inputs?: SimInput[]
  buffs: SimSpanRow[]
  /** buffs on the enemy, each row by the character that put it there */
  enemyBuffs: SimSpanRow[]
  /** the enemy's negative statuses: every change to their stacks and the stretch each was up (`simStatuses`) */
  statuses?: SimStatuses
  /** buffs on the team itself (FormationBuffs: the player entity's), not on a character */
  teamBuffs?: SimSpanRow[]
  /**
   * the enemy's attributes by EAttributeType id (percentages out of 10000): as it spawned (at 0), then each change its
   * buffs make, when the client learns of it
   */
  enemyStats?: { at: number; attribute: number; value: number }[]
  /** the run's enemy: a row of the enemy table */
  enemy?: SimEnemy
  /** the Tune Break key's focus on the on-field character: each stretch it was armed and what ended it */
  focus?: SimFocus[]
  /** each member's stats (its sheet with its buffs' modifiers) at the start and at each change, same units */
  stats?: { at: number; character: number; attribute: number; value: number }[]
  /** each member's Energy and Concerto (hundredths) after each hit that gave some */
  resources?: { at: number; character: number; energy: number; concerto: number }[]
  /** each member's Energy against its Liberations on the echoes it wears */
  energy?: SimEnergy[]
  /**
   * each member's stretches with the Outro ready (the game's 激活QTE tag: a full Concerto bar made active by a
   * Concerto change or a hit while on field)
   */
  outroReady?: { character: number; spans: [number, number][] }[]
  /** the team's heals, HP costs and shields, as they reached the client (`simHeals`); not damage: in no total */
  heals?: SimHeal[]
  /** each member's height above the ground in cm, on each frame that changed it (0: it landed) */
  heights?: { at: number; character: number; height: number }[]
  /** each landing into the roll */
  landRolls?: SimLandRoll[]
  /** absent: the run has none */
  jccWindows?: SimJccWindow[]
  /** the rows whose jump the next attack replaced on the ground (a JCC); absent: none */
  jccs?: number[]
  tags: SimSpanRow[]
  events: SimLogEvent[]
  /** by row: the cancel types it can pick (its flags on /admin/cancels, and the priority opening before its total frames) */
  cancels?: string[][]
  /** by row, by cancel type (`none`: no cancel): the frame of the row the next one starts on by default */
  cancelFrames?: Record<string, number>[]
  /** by row: null, or the Dash / Jump its cancel type inserts as this run played it (`RowMove`) */
  moves?: (RowMove | null)[]
  /** by row: null, or for a row pressed by the player after its swap, the frames after the swap it started on and
   * the frames it would be with no number typed */
  afterSwaps?: ({ frames: number | null; default: number } | null)[]
  /** by row: null, or for a Hold row whose release hands over to a pressed row, the frames after the release the
   * next row started on and the frames it would be with no number typed */
  afterReleases?: ({ frames: number | null; default: number } | null)[]
  /** by row: null, or for a Dodge row, the frame of its dash the perfect dodge took over on (null: it did not), the
   * frame with no number typed, and the first and last frame the dash allows */
  dodges?: (RowDodge | null)[]
  /** by row: the variants of its ability it can pick */
  variants?: string[][]
}

/** `label`: the English name (id and folder until one is set); `color`: the Character Editor's, null until set. */
export type SimCharacter = {
  id: number
  /** its place on the site: its own id; the male and female Rover of an element share one (one per team, one set list) */
  position: number
  label: string
  /** its name for tight spaces ("Rover: S"); none: the full name */
  shortName?: string | null
  color: string | null
  element: number
  weaponType: number
  icon: string | null
  /** body type (MaleM, FemaleM, ...) */
  body: string
  /** what its rows can hold: its abilities, then Jump, Dash and Dodge, each by id, sim name and full name */
  rows: RowName[]
  /** how many of its abilities the skill dropdown lists before its main echo's rows (the Dropdown order page) */
  echoAt: number
  /** the buffs that mean its second form (Zani's Inferno Mode): a row cast while it holds one is darkened, as v1 */
  formBuffs?: number[]
  /** the forte gauges its kit uses (set in the Character Editor): the attribute the run logs each under, its name */
  forte: SimGauge[]
  /** its skill tree as the Characters tab shows it */
  tree: SimTree
  /** the attack types whose DMG bonus its Stats tab shows (Character Editor) */
  damageTypes: DamageType[]
  /** its Resonance Modes (two, or none): the pick is the build's `mode` */
  modes: SimMode[]
  /** the sequence it joins a team at (Character Editor; Rover: 6) */
  autoSequence: number
  /** its roles, for the Energy Regen its build may wear (`EnergyRole`) */
  support?: boolean
  erScaler?: boolean
  /** its signature weapon (Character Editor), null when none is set */
  signatureWeapon: number | null
  /** the weapon it holds when none is picked: its signature, else its type's Training weapon */
  defaultWeapon: number
}

/** a forte gauge the kit uses: its attribute, name, and value when the run starts (the character's base attributes) */
export type SimGauge = { attribute: number; name: string; start?: number }

/**
 * A character's skill tree: the five upgradable skills in the game's order (Normal Attack, Resonance Skill, Forte
 * Circuit, Liberation, Intro), the stat nodes' names in the outer and inner columns, the inherent skills bottom up.
 */
export type SimTree = {
  skills: { skill: number; name: string; slot: string; maxLevel: number }[]
  stats: { outer: string; inner: string }
  inherents: { skill: number; name: string }[]
}

export const SIXTY = 60

/** The game clock (FlowTime, the challenge timer) at a real frame: real time less the time stops before it. */
export function gameFrame(frame: number, stops: [number, number][]): number {
  return frame - stops.reduce((sum, [start, end]) => sum + Math.max(0, Math.min(frame, end) - start), 0)
}

/** v1's time column: minutes:seconds:hundredths from 60 fps frames. */
export function clock(frame: number): string {
  const hundredths = Math.floor((frame / SIXTY) * 100 + 1e-6)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${Math.floor(hundredths / 6000)}:${pad(Math.floor(hundredths / 100) % 60)}:${pad(hundredths % 100)}`
}

/** A Resonance Mode of a character: 1 or 2, the game's branch id, its full title and its short name. */
export type SimMode = { index: number; id: number; name: string; short: string; icon: string | null }
