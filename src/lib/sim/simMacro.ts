import type { SimTimeline } from './simTypes'

/** the run's key names as the combat tracker's macro names them (its Macro tab; the client's Macro.cs) */
const MACRO_KEYS: Record<string, string> = {
  Attack: 'attack',
  Skill: 'skill',
  Liberation: 'ult',
  Echo: 'echo',
  Jump: 'jump',
  Dodge: 'dodge',
  'Tune Break': 'interact',
  W: 'w',
  '1': 'swap1',
  '2': 'swap2',
  '3': 'swap3',
}

/** centimeters from the enemy the macro stands the character at before frame 0 */
const PLACE_GAP = 100

/** the run's inputs are in 60 fps frames */
const SIXTY = 60

/** 60 fps frames: W's lead before the Dodge key and its hold after it, so the dash goes forward */
const DASH_LEAD = 3

/** 60 fps frames the Dodge key is held */
const DASH_HOLD = 5

type Line = { frame: number; down: boolean; key: string }

type Stroke = { key: string; down: number; up: number | null; character: number }

/** every Dodge stroke held `DASH_HOLD`, with a W stroke around it */
function forwardDashes(strokes: Map<string, Stroke>): void {
  const dashes = [...strokes.values()].filter((stroke) => stroke.key === 'dodge')
  for (const dash of dashes) {
    dash.up = dash.down + DASH_HOLD
    strokes.set(`w:dash:${dash.down}`, {
      key: 'w',
      down: dash.down - DASH_LEAD,
      up: dash.up + DASH_LEAD,
      character: dash.character,
    })
  }
}

/**
 * The run's key script as a combat tracker macro: every key's down and up on its absolute frame, at the run's own
 * fps with the engine fixed at it, the team reset with the first key's character active and stood 100 cm from the
 * enemy. A swap key acts on its press alone (a tap). A dash goes forward: W goes down 3 frames before the Dodge key,
 * the Dodge key is held 5 frames, and W comes up 3 frames after it. Null: the run pressed no key the macro knows.
 */
export function macroText(timeline: SimTimeline): { text: string; unknown: string[] } | null {
  const scale = timeline.fps / SIXTY
  const strokes = new Map<string, Stroke>()
  const unknown = new Set<string>()
  for (const input of timeline.inputs ?? []) {
    if (input.key === null) {
      continue
    }
    const key = MACRO_KEYS[input.key]
    if (key === undefined) {
      unknown.add(input.key)
      continue
    }
    // rows a held key gave one after another share its stroke
    strokes.set(`${key}:${input.down}`, { key, down: input.down, up: input.up, character: input.character })
  }
  forwardDashes(strokes)
  const list = [...strokes.values()].sort((a, b) => a.down - b.down)
  // the first key: the run's own, not a dash's W before it
  const first = list.find((stroke) => stroke.key !== 'w') ?? list[0]
  if (first === undefined) {
    return null
  }
  // a key held before the round starts: frame 0 is the earliest key
  const origin = Math.min(0, ...list.map((stroke) => stroke.down))
  const frame = (at: number) => Math.round((at - origin) * scale)
  const lines: Line[] = []
  for (const stroke of list) {
    const down = frame(stroke.down)
    if (stroke.key.startsWith('swap')) {
      lines.push({ frame: down, down: true, key: stroke.key })
      continue
    }
    lines.push({ frame: down, down: true, key: stroke.key })
    lines.push({ frame: Math.max(down + 1, frame(stroke.up ?? stroke.down)), down: false, key: stroke.key })
  }
  // a key that comes up and goes down on one frame comes up first
  lines.sort((a, b) => a.frame - b.frame || Number(a.down) - Number(b.down))
  const head = [`role ${first.character}`, `fps ${timeline.fps}`, 'fixed on', `place ${PLACE_GAP}`]
  const keys = lines.map((line) =>
    line.key.startsWith('swap')
      ? `${line.frame} tap ${line.key}`
      : `${line.frame} ${line.down ? 'down' : 'up'} ${line.key}`,
  )
  return { text: [...head, ...keys].join('\n') + '\n', unknown: [...unknown] }
}
