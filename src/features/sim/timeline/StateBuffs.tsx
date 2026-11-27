import type { LaneSlot } from '@/lib/sim/simLayout'
import type { ActiveBuff } from '@/lib/sim/simBuffNames'
import { SIXTY } from '@/lib/sim/simTypes'

type Props = {
  buffs: ActiveBuff[]
  slots: LaneSlot[]
  /** the Team and Enemy pages say whose each buff is (held by, or put on the enemy by) */
  showWho: boolean
}

function left(frames: number | null): string {
  return frames === null ? '∞' : `${(frames / SIXTY).toFixed(1)}s`
}

/**
 * The buffs on at the frame, as v1's Buffs page lists them: the name (the id, dimmed, until the buff catalog names
 * it), its effect at its stacks, the stacks, and the time left. A buff opens the buff catalog in a new tab.
 */
export function StateBuffs({ buffs, slots, showWho }: Props) {
  if (buffs.length === 0) {
    return <div className="sim-state-empty">—</div>
  }
  return (
    <div className="sb-list">
      {buffs.map((buff) => {
        const slot = slots.find((one) => one?.id === buff.character) ?? null
        return (
          <a
            key={`${buff.character}:${buff.id}`}
            className={buff.active ? 'sb-row' : 'sb-row is-inactive'}
            title={
              buff.active
                ? undefined
                : 'Inactive: its holder does not meet its condition (an on-field-only buff while off field)'
            }
            href={`/admin/buffs?id=${buff.id}`}
            target="_blank"
            rel="noreferrer"
            style={{ borderLeftColor: slot?.color ?? 'var(--border)' }}
          >
            <span className={buff.name === null ? 'sb-name is-unnamed' : 'sb-name'}>
              {buff.name ?? buff.id}
            </span>
            <span className="sb-effect">
              {buff.effect}
              {buff.max > 1 && ` (${buff.stacks}/${buff.max})`}
              {buff.max <= 1 && buff.stacks > 1 && ` (×${buff.stacks})`}
              {showWho && slot !== null && <span className="sb-who"> · {slot.label}</span>}
            </span>
            <span className="sb-left">{left(buff.left)}</span>
          </a>
        )
      })}
    </div>
  )
}
