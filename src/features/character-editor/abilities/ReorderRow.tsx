import type { HTMLAttributes } from 'react'
import type { AbilitySummary } from '@/lib/adminTypes'
import { AbilityCells } from './AbilityCells'
import type { DropSide } from './useReorder'

/** `drop`: the drop line on this row, at its top or bottom (null: none) */
type Props = { ability: AbilitySummary; drag: HTMLAttributes<HTMLDivElement>; drop: DropSide | null }

export function ReorderRow({ ability, drag, drop }: Props) {
  const line = drop === null ? '' : ` is-drop-${drop}`
  return (
    <div className={`ability-grid-row is-reordering${line}`} {...drag}>
      <div className="atd atd-expand ability-grip" aria-hidden="true">
        ⋮⋮
      </div>
      <AbilityCells ability={ability} />
      <div className="atd" />
    </div>
  )
}
