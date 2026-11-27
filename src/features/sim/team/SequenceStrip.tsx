import { useEffect, useRef, type CSSProperties } from 'react'
import { MAX_SEQUENCE } from '@/lib/sim/simBuild'
import type { StripAnchor } from './useSequenceList'
import { useClickAway } from './useClickAway'
import './sequenceStrip.css'

const SEQUENCES = Array.from({ length: MAX_SEQUENCE + 1 }, (_, sequence) => sequence)

type Props = {
  color: string
  label: string
  sequence: number
  anchor: StripAnchor
  onPick: (sequence: number) => void
  onClose: () => void
}

/** The current sequence, the ones it includes (every one below it), the rest. */
function cellClass(one: number, sequence: number): string {
  if (one === sequence) {
    return 'team-seq-cell is-current'
  }
  return one < sequence ? 'team-seq-cell is-included' : 'team-seq-cell'
}

/**
 * The sequence list under a team card's S chip: a small popup with S0 to S6 in a row, the current one in the
 * character's color and the ones below it tinted, as a sequence includes them. Picking one closes it; so do a press
 * outside the card and Escape.
 */
export function SequenceStrip({ color, label, sequence, anchor, onPick, onClose }: Props) {
  const box = useRef<HTMLDivElement>(null)
  useClickAway(box, onClose)
  useEffect(() => {
    const escape = (event: KeyboardEvent) => (event.key === 'Escape' ? onClose() : undefined)
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [onClose])
  return (
    <div
      ref={box}
      className="team-seq-strip"
      role="listbox"
      aria-label={`${label} sequence`}
      style={{ '--char-color': color, ...anchor } as CSSProperties}
    >
      {SEQUENCES.map((one) => (
        <button
          key={one}
          type="button"
          role="option"
          aria-selected={one === sequence}
          className={cellClass(one, sequence)}
          onClick={() => onPick(one)}
        >
          S{one}
        </button>
      ))}
    </div>
  )
}
