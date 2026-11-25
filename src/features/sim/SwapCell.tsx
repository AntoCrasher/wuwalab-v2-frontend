import { useState, type KeyboardEvent } from 'react'
import { GridText } from '@/ui'
import { frames } from './simFormat'

/**
 * v1's SwapF cell (actualFrames.js): on a row the next one swaps out of (another character's row, or this character's
 * Outro), the frame the swap waits for from the row's start. Empty, its dim placeholder is the frame the run swapped
 * on; a typed frame that did not hold (the swap came later) gives way to that frame in orange, back while editing.
 */
export type Swap = { shown: boolean; actual: number | null }

type Props = { swap: Swap; value: number | null; onChange: (value: number | null) => void }

function wholeOf(text: string): number | null {
  const value = Number(text)
  return text.trim() === '' || !Number.isInteger(value) ? null : value
}

function titleOf(value: number | null, actual: number | null, waited: boolean): string {
  if (actual === null) {
    return 'Swap frame (default: 15)'
  }
  if (!waited || value === null) {
    return `Swapped on frame ${frames(actual)}`
  }
  const off = actual - value
  return `Set ${value} · swapped on frame ${frames(actual)} (${off > 0 ? `waited ${frames(off)}f` : `${frames(-off)}f earlier`})`
}

/** The frame an arrow key steps from: the typed one, else the one the run swapped on, else the default. */
function stepFrom(value: number | null, actual: number | null): number {
  return value ?? (actual === null ? DEFAULT_SWAP : Math.round(actual))
}

const DEFAULT_SWAP = 15

export function SwapCell({ swap, value, onChange }: Props) {
  const [editing, setEditing] = useState(false)
  const { actual } = swap
  // up / down step the frame (the run waits until the keys settle: useRun's debounce)
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0
    if (step !== 0) {
      event.preventDefault()
      onChange(stepFrom(value, actual) + step)
    }
  }
  const waited = value !== null && actual !== null && Math.abs(value - actual) > 1e-6
  const shown = waited && !editing ? '' : value === null ? '' : String(value)
  return (
    <div
      className={waited ? 'rot-td rot-col-frame rot-col-swap is-waited' : 'rot-td rot-col-frame rot-col-swap'}
      title={swap.shown ? titleOf(value, actual, waited) : undefined}
      onFocus={() => setEditing(true)}
      onBlur={() => setEditing(false)}
      onKeyDown={swap.shown ? onKeyDown : undefined}
    >
      {swap.shown && (
        <GridText
          label="Swap frame"
          value={shown}
          placeholder={actual === null ? '' : frames(actual)}
          onChange={(text) => onChange(wholeOf(text))}
        />
      )}
    </div>
  )
}
