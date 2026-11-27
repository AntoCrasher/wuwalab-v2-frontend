import { useState, type KeyboardEvent } from 'react'
import { GridText, Tooltip } from '@/ui'
import { frames } from '../simFormat'

/**
 * v1's SwapF and CancelF cells (actualFrames.js): on a row the next one takes over from, the frame it does so at, from
 * the row's start. SwapF when the next row swaps out of it (another character, or this character's Outro), CancelF
 * when the next row is this character's. Empty, the dim placeholder is the frame the run took over on; a typed frame
 * that did not hold gives way to that frame in orange, back while editing. Up / down step it.
 */
/** `missed`: a typed cancel frame that gave no cancel (the cast played to its next attack anyway) */
export type Cut = { shown: boolean; actual: number | null; missed?: boolean }

export type CutKind = 'swap' | 'cancel'

const KINDS: Record<
  CutKind,
  { label: string; verb: string; column: string; byDefault: string; from: number }
> = {
  swap: { label: 'Swap frame', verb: 'Swapped', column: 'rot-col-swap', byDefault: 'default: 15', from: 15 },
  cancel: {
    label: 'Cancel frame',
    verb: 'Cancelled',
    column: 'rot-col-cancel',
    byDefault: 'default: the next attack',
    from: 0,
  },
}

type Props = { kind: CutKind; cut: Cut; value: number | null; onChange: (value: number | null) => void }

function wholeOf(text: string): number | null {
  const value = Number(text)
  return text.trim() === '' || !Number.isInteger(value) ? null : value
}

function titleOf(kind: CutKind, value: number | null, cut: Cut, waited: boolean): string {
  const { label, verb, byDefault } = KINDS[kind]
  const { actual } = cut
  if (cut.missed === true && value !== null) {
    return `Set ${value} · no cancel: played to the next attack`
  }
  if (actual === null) {
    return `${label} (${byDefault})`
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
  // up / down step the frame from the typed one, else the one in use (the run waits until the keys settle)
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0
    if (step !== 0) {
      event.preventDefault()
      onChange((value ?? (actual === null ? KINDS[kind].from : Math.round(actual))) + step)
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
            onChange={(text) => onChange(wholeOf(text))}
          />
        </Tooltip>
      )}
    </div>
  )
}
