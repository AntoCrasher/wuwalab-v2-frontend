import { frames } from '../simFormat'

/** `missed`: a typed cancel frame that gave no cancel (the cast played to its next attack anyway) */
/** `next`: the frame of the row the next one started on, a cancel or not (the cancel cell's only) */
/** `pending`: the last row's cut, with no row after it to cut into yet */
export type Cut = {
  shown: boolean
  actual: number | null
  missed?: boolean
  next?: number | null
  pending?: boolean
  /** the row before its character's Outro: the cut has no say in when the Outro starts */
  moot?: boolean
}

export type CutKind = 'swap' | 'cancel' | 'echo' | 'hold' | 'semi'

export const KINDS: Record<
  CutKind,
  {
    label: string
    verb: string
    column: string
    byDefault: string
    from: number
    least?: number
    note?: string
  }
> = {
  swap: { label: 'Swap frame', verb: 'Swapped', column: 'rot-col-swap', byDefault: 'default: 15', from: 15 },
  cancel: {
    label: 'Cancel frame',
    verb: 'Cancelled',
    column: 'rot-col-cancel',
    byDefault: 'default: the next attack',
    from: 0,
  },
  // an echo that plays on the character itself: the next row's start, cutting it or not
  semi: {
    label: 'Cancel frame',
    verb: 'Next row',
    column: 'rot-col-cancel',
    byDefault: 'default: as soon as the next row can start',
    from: 0,
    note: 'The frame of this echo the next row starts on. An ability that outranks the echo cancels it by itself.',
  },
  // a Hold row: the frames its key stays down into the cast; a whole hold is the first frame the key is not needed
  hold: {
    label: 'Hold frames',
    verb: 'Held',
    column: 'rot-col-cancel',
    byDefault: 'default: the whole hold',
    from: 1,
    least: 1,
    note: 'Frames the key stays down after the ability starts. Empty holds it to the end.',
  },
  // a summon echo's row: no animation of its own, so the cell times its press beside the skill before it
  echo: {
    label: 'Echo frame',
    verb: 'Cast',
    column: 'rot-col-cancel',
    byDefault: 'default: 1',
    from: 1,
    least: 1,
    note: 'Frames after the ability before it is cast that this echo is cast. At least 1, and no later than the frame the next ability is cast or the swap happens.',
  },
}

/** Whether the typed frame did not hold: the run took over on another one, or not at all. */
export const isWaited = (value: number | null, { actual, missed }: Cut): boolean =>
  value !== null && ((actual !== null && Math.abs(value - actual) > 1e-6) || missed === true)

export function titleOf(kind: CutKind, value: number | null, cut: Cut, waited: boolean): string {
  const { note } = KINDS[kind]
  const said = stateOf(kind, value, cut, waited)
  return note === undefined ? said : `${said}. ${note}`
}

function stateOf(kind: CutKind, value: number | null, cut: Cut, waited: boolean): string {
  const { label, verb, byDefault } = KINDS[kind]
  const { actual } = cut
  if (cut.missed === true && value !== null) {
    return `Set ${value} · no cancel: played to the next attack`
  }
  if (actual === null) {
    return `${label} (${byDefault})`
  }
  if (kind === 'hold') {
    const held = `${verb} ${frames(actual)}f`
    // the run held on past the typed frame (the next row needs the hold) or the hold ended sooner
    return waited && value !== null ? `Set ${value} · ${held.toLowerCase()}` : held
  }
  if (!waited || value === null) {
    return `${verb} on frame ${frames(actual)}`
  }
  const off = actual - value
  const how = off > 0 ? `waited ${frames(off)}f` : `${frames(-off)}f earlier`
  return `Set ${value} · ${verb.toLowerCase()} on frame ${frames(actual)} (${how})`
}
