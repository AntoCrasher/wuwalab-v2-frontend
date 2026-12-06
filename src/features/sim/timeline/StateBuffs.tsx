import type { LaneSlot } from '@/lib/sim/simLayout'
import type { ActiveBuff } from '@/lib/sim/simBuffNames'
import { SIXTY } from '@/lib/sim/simTypes'
import { Tooltip } from '@/ui'

type Props = {
  buffs: ActiveBuff[]
  slots: LaneSlot[]
  /** each buff's color: its source's on Self, its giver's on Team and Enemy */
  colorOf: (buff: ActiveBuff) => string | undefined
  /** the Team and Enemy pages say who gave each buff */
  showWho: boolean
}

const INACTIVE = 'Inactive: its holder does not meet its condition (an on-field-only buff while off field)'

const COOLDOWN = 'cooldown'
const COOLDOWN_SUFFIX = ' (Cooldown)'

/** A cooldown buff shows as the mechanic it blocks, as v1's: the catalog's `(Cooldown)` suffix is dropped. */
function shown(buff: ActiveBuff): string {
  const name = buff.name ?? buff.id
  return buff.category === COOLDOWN && name.endsWith(COOLDOWN_SUFFIX)
    ? name.slice(0, -COOLDOWN_SUFFIX.length)
    : name
}

/** The buff's name (its id, dimmed, until the catalog names it); an inactive one says why on hover. */
function Name({ buff }: { buff: ActiveBuff }) {
  const name = <span className={buff.name === null ? 'sb-name is-unnamed' : 'sb-name'}>{shown(buff)}</span>
  return buff.active ? (
    name
  ) : (
    <Tooltip content={INACTIVE} hasHoverIndication={false}>
      {name}
    </Tooltip>
  )
}

function left(frames: number | null): string {
  return frames === null ? '∞' : `${(frames / SIXTY).toFixed(1)}s`
}

function rowClass(buff: ActiveBuff): string {
  const cooldown = buff.category === COOLDOWN ? ' is-cooldown' : ''
  return `sb-row${buff.active ? '' : ' is-inactive'}${cooldown}`
}

/** The effect's own cooldown and the next period, where the buff has them. */
function Times({ buff }: { buff: ActiveBuff }) {
  return (
    <>
      {buff.cooldown !== null && <span className="sb-time"> · cooldown {left(buff.cooldown)}</span>}
      {buff.next !== null && <span className="sb-time"> · next in {left(buff.next)}</span>}
    </>
  )
}

/**
 * The buffs on at the frame, as v1's Buffs page lists them: the name (the id, dimmed, until the buff catalog names
 * it), its effect at its stacks, the stacks, and the time left. A buff opens the buff catalog in a new tab.
 */
export function StateBuffs({ buffs, slots, colorOf, showWho }: Props) {
  if (buffs.length === 0) {
    return <div className="sim-state-empty">—</div>
  }
  return (
    <div className="sb-list">
      {buffs.map((buff) => {
        const giver = slots.find((one) => one?.id === buff.by) ?? null
        return (
          <a
            key={`${buff.character}:${buff.id}`}
            className={rowClass(buff)}
            href={`/admin/buffs?id=${buff.id}`}
            target="_blank"
            rel="noreferrer"
            style={{
              borderLeftColor: buff.category === COOLDOWN ? 'var(--red)' : (colorOf(buff) ?? 'var(--border)'),
            }}
          >
            <Name buff={buff} />
            <span className="sb-effect">
              {buff.category === COOLDOWN ? 'Trigger cooldown' : buff.effect}
              {buff.max > 1 && ` (${buff.stacks}/${buff.max})`}
              {buff.max <= 1 && buff.stacks > 1 && ` (×${buff.stacks})`}
              <Times buff={buff} />
              {showWho && giver !== null && <span className="sb-who"> · {giver.label}</span>}
            </span>
            <span className="sb-left">{left(buff.left)}</span>
          </a>
        )
      })}
    </div>
  )
}
