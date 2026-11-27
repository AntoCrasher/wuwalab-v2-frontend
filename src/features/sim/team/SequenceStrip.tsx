import { useEffect, useRef, type CSSProperties } from 'react'
import { MAX_RANK, MAX_SEQUENCE } from '@/lib/sim/simBuild'
import type { StripAnchor } from './useSequenceList'
import { useClickAway } from './useClickAway'
import './sequenceStrip.css'

/** What a list picks: a sequence (S0-S6, each including the ones below it) or a weapon rank (R1-R5). */
export type StripKind = 'sequence' | 'rank'

const KINDS: Record<StripKind, { prefix: string; values: number[]; includes: boolean }> = {
  sequence: {
    prefix: 'S',
    values: Array.from({ length: MAX_SEQUENCE + 1 }, (_, one) => one),
    includes: true,
  },
  rank: { prefix: 'R', values: Array.from({ length: MAX_RANK }, (_, one) => one + 1), includes: false },
}

type Props = {
  kind?: StripKind
  color: string
  label: string
  sequence: number
  anchor: StripAnchor
  onPick: (sequence: number) => void
  onClose: () => void
}

/** The current value, the ones it includes (every sequence below it), the rest. */
function cellClass(one: number, sequence: number, includes: boolean): string {
  if (one === sequence) {
    return 'team-seq-cell is-current'
  }
  return includes && one < sequence ? 'team-seq-cell is-included' : 'team-seq-cell'
}

/**
 * The sequence list under a team card's S chip: a small popup with S0 to S6 in a row, the current one in the
 * character's color and the ones below it tinted, as a sequence includes them. Picking one closes it; so do a press
 * outside the card and Escape.
 */
export function SequenceStrip({ kind = 'sequence', color, label, sequence, anchor, onPick, onClose }: Props) {
  const { prefix, values, includes } = KINDS[kind]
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
      aria-label={`${label} ${kind}`}
      style={{ '--char-color': color, ...anchor } as CSSProperties}
    >
      {values.map((one) => (
        <button
          key={one}
          type="button"
          role="option"
          aria-selected={one === sequence}
          className={cellClass(one, sequence, includes)}
          onClick={() => onPick(one)}
        >
          {prefix}
          {one}
        </button>
      ))}
    </div>
  )
}
