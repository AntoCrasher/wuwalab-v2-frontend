import { useState, type KeyboardEvent } from 'react'
import { GridText, Tooltip } from '@/ui'
import { frames } from '../simFormat'

/**
 * v1's SwapF and CancelF cells (actualFrames.js): on a row the next one takes over from, the frame it does so at, from
 * the row's start. SwapF when the next row swaps out of it (another character, or this character's Outro), CancelF
 * when the next row is this character's. Empty, the dim placeholder is the frame the run took over on; a typed frame
 * that did not hold gives way to that frame in orange, back while editing. Up / down step it. On a Hold row the
 * cancel cell is the frames the key stays down: empty, the dim placeholder is the whole hold.
 */
/** `missed`: a typed cancel frame that gave no cancel (the cast played to its next attack anyway) */
export type Cut = { shown: boolean; actual: number | null; missed?: boolean }

export type CutKind = 'swap' | 'cancel' | 'echo' | 'hold'

const KINDS: Record<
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

type Props = { kind: CutKind; cut: Cut; value: number | null; onChange: (value: number | null) => void }

function wholeOf(text: string): number | null {
  const value = Number(text)
  return text.trim() === '' || !Number.isInteger(value) ? null : value
}

function titleOf(kind: CutKind, value: number | null, cut: Cut, waited: boolean): string {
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
    return `${verb} ${frames(actual)}f`
  }
  if (!waited || value === null) {
    return `${verb} on frame ${frames(actual)}`
  }
  const off = actual - value
  const how = off > 0 ? `waited ${frames(off)}f` : `${frames(-off)}f earlier`
  return `Set ${value} · ${verb.toLowerCase()} on frame ${frames(actual)} (${how})`
}

export function FrameCell({ kind, cut, value, onChange }: Props) {
  const [editing, setEditing] = useState(false)
  const { actual } = cut
  const least = KINDS[kind].least
  // a kind with a least frame never goes under it
  const set = (next: number | null) =>
    onChange(next === null || least === undefined ? next : Math.max(least, next))
  // up / down step the frame from the typed one, else the one in use (the run waits until the keys settle)
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0
    if (step !== 0) {
      event.preventDefault()
      set((value ?? (actual === null ? KINDS[kind].from : Math.round(actual))) + step)
    }
  }
  const waited =
    value !== null && ((actual !== null && Math.abs(value - actual) > 1e-6) || cut.missed === true)
  const classes = ['rot-td', 'rot-col-frame', 'rot-col-cut', KINDS[kind].column, waited ? 'is-waited' : '']
  return (
    <div
      className={classes.join(' ').trim()}
      onFocus={() => setEditing(true)}
      onBlur={() => setEditing(false)}
      onKeyDown={cut.shown ? onKeyDown : undefined}
    >
      {cut.shown && (
        <Tooltip content={titleOf(kind, value, cut, waited)} hasHoverIndication={false}>
          <GridText
            label={KINDS[kind].label}
            value={(waited && actual !== null && !editing) || value === null ? '' : String(value)}
            placeholder={actual === null ? '' : String(Math.round(actual))}
            onChange={(text) => set(wholeOf(text))}
          />
        </Tooltip>
      )}
    </div>
  )
}
