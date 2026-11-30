import { SLOTS, type EchoSet, type EchoSlot, type EchoSubstat } from './echoSet'

/**
 * A character's five echoes as copy and paste text (echo-builds.md "Copy and paste text", Anton's compact format):
 * `{"wl":"echoes","v":1,"e":[[cost, sonata id, main echo id (0: none), main stat id, substats], ...]}`, a substat
 * `[stat id, tier from 0]` or null, stat ids the game's. `wl` is what a paste is known by. Writer and reader live here
 * together, so the format changes in one place.
 */
const MARK = 'echoes'
const VERSION = 1

type Copied = { set: EchoSet; mainEcho: number | null }

export function writeEchoes(set: EchoSet, mainEcho: number | null): string {
  const echoes = set.flatMap((slot, index) =>
    slot === null
      ? []
      : [[slot.cost, slot.sonata, index === 0 ? (mainEcho ?? 0) : 0, slot.main, slot.substats]],
  )
  return JSON.stringify({ wl: MARK, v: VERSION, e: echoes })
}

/** The text as five echoes, or why it is not any: not WuwaLab's, or not the shape it writes. */
export function readEchoes(text: string): Copied | { error: string } {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { error: 'The clipboard holds no WuwaLab echoes' }
  }
  if (!isRecord(data) || data.wl !== MARK) {
    return { error: 'The clipboard holds no WuwaLab echoes' }
  }
  if (data.v !== VERSION || !Array.isArray(data.e) || data.e.length > SLOTS) {
    return { error: 'The echoes are in a version this page cannot read' }
  }
  const slots = data.e.map(slotOf)
  if (slots.some((slot) => slot === null)) {
    return { error: 'An echo in the clipboard is not complete' }
  }
  const first: unknown = (data.e[0] as unknown[] | undefined)?.[2]
  const set = Array.from({ length: SLOTS }, (_, index) => slots[index] ?? null)
  return { set, mainEcho: typeof first === 'number' && first > 0 ? first : null }
}

function slotOf(entry: unknown): EchoSlot | null {
  if (!Array.isArray(entry) || entry.length !== 5) {
    return null
  }
  const [cost, sonata, , main, substats] = entry as unknown[]
  if (
    typeof cost !== 'number' ||
    typeof sonata !== 'number' ||
    typeof main !== 'number' ||
    !Array.isArray(substats)
  ) {
    return null
  }
  const subs = (substats as unknown[]).map((one): EchoSubstat | null | undefined =>
    one === null
      ? null
      : Array.isArray(one) && typeof one[0] === 'number' && typeof one[1] === 'number'
        ? [one[0], one[1]]
        : undefined,
  )
  if (subs.length > SLOTS || subs.some((one) => one === undefined)) {
    return null
  }
  const kept = subs.filter((one): one is EchoSubstat | null => one !== undefined)
  return { cost, sonata, main, substats: Array.from({ length: SLOTS }, (_, index) => kept[index] ?? null) }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
