import { useState, type KeyboardEvent } from 'react'
import { GridText, Tooltip } from '@/ui'
import { isWaited, KINDS, titleOf, type Cut, type CutKind } from './frameTips'

/**
 * v1's SwapF and CancelF cells (actualFrames.js): on a row the next one takes over from, the frame it does so at, from
 * the row's start. SwapF when the next row swaps out of it (another character, or this character's Outro), CancelF
 * when the next row is this character's. Empty, the dim placeholder is the frame the run took over on; a typed frame
 * that did not hold gives way to that frame in orange, back while editing. Up / down step it. On a Hold row the
 * cancel cell is the frames the key stays down: empty, the dim placeholder is the whole hold.
 */
type Props = { kind: CutKind; cut: Cut; value: number | null; onChange: (value: number | null) => void }

/** a typed frame: any number from 0 up, halves and other decimals too (the run acts on its next step) */
function frameOf(text: string): number | null {
  const value = Number(text.replace(',', '.'))
  return text.trim() === '' || !Number.isFinite(value) || value < 0 ? null : value
}

export function FrameCell({ kind, cut, value, onChange }: Props) {
  // the text as typed while the box is edited: "33." on the way to 33.5 is still the number 33
  const [typed, setTyped] = useState<string | null>(null)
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
      const next = Math.max(
        least ?? 0,
        (value ?? (actual === null ? KINDS[kind].from : Math.round(actual))) + step,
      )
      setTyped(String(next))
      set(next)
    }
  }
  const waited = isWaited(value, cut)
  const classes = ['rot-td', 'rot-col-frame', 'rot-col-cut', KINDS[kind].column, waited ? 'is-waited' : '']
  return (
    <div
      className={classes.join(' ').trim()}
      onFocus={() => setTyped(value === null ? '' : String(value))}
      onBlur={() => setTyped(null)}
      onKeyDown={cut.shown ? onKeyDown : undefined}
    >
      {cut.shown && (
        <Tooltip content={titleOf(kind, value, cut, waited)} hasHoverIndication={false}>
          <GridText
            label={KINDS[kind].label}
            value={typed ?? ((waited && actual !== null) || value === null ? '' : String(value))}
            placeholder={actual === null ? '' : String(Math.round(actual * 100) / 100)}
            onChange={(text) => {
              setTyped(text)
              set(frameOf(text))
            }}
          />
        </Tooltip>
      )}
    </div>
  )
}
