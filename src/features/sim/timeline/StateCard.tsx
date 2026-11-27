import { createPortal } from 'react-dom'
import { activeAt, isShared } from '@/lib/sim/simBuffNames'
import { enemyStatLines } from '@/lib/sim/simEnemy'
import { forteAt } from '@/lib/sim/simForte'
import type { LaneSlot } from '@/lib/sim/simLayout'
import { SIXTY, type SimTimeline } from '@/lib/sim/simTypes'
import { CharTooltip } from '@/ui'
import { ForteLines } from '../table/ForteCell'
import { EnemyStatLines } from './EnemyStatLines'
import { StateBuffs } from './StateBuffs'
import { STATE_PAGES, type StateHover, type StatePage } from './useStateCard'
import './stateCard.css'

type Props = {
  hover: StateHover
  slots: LaneSlot[]
  timeline: SimTimeline
  locked: boolean
  page: StatePage
  onPage: (page: StatePage) => void
}

const LABELS: Record<StatePage, string> = { player: 'Player', team: 'Team', enemy: 'Enemy', state: 'State' }

/**
 * The page's content at the frame: the character's own buffs (Player); its copies of the team's shared buffs and the
 * buffs on the team itself (Team: their FormationPolicy says so); the enemy's level, DEF, any resistance off 20%, and
 * the buffs on it (Enemy); the forte gauges (State).
 */
function Page({ hover, slots, timeline, page }: Omit<Props, 'locked' | 'onPage'>) {
  const at = (rows: SimTimeline['buffs']) => activeAt(rows, hover.frame, timeline.stops)
  if (page === 'player') {
    const own = timeline.buffs.filter((row) => row.character === hover.character && !isShared(row))
    return <StateBuffs buffs={at(own)} slots={slots} showWho={false} />
  }
  if (page === 'team') {
    return (
      <StateBuffs
        buffs={at([
          ...timeline.buffs.filter((row) => row.character === hover.character && isShared(row)),
          ...(timeline.teamBuffs ?? []),
        ])}
        slots={slots}
        showWho={false}
      />
    )
  }
  if (page === 'enemy') {
    const stats = enemyStatLines(timeline.enemyStats)
    return (
      <>
        <EnemyStatLines lines={stats} />
        <div className="sim-state-head">Buffs</div>
        <StateBuffs buffs={at(timeline.enemyBuffs)} slots={slots} showWho />
      </>
    )
  }
  const slot = slots.find((one) => one?.id === hover.character) ?? null
  const gauges = forteAt(timeline, hover.character, slot?.forte ?? [], hover.frame)
  return (
    <>
      <div className="sim-state-head">Forte</div>
      {gauges.length === 0 ? <div className="sim-state-empty">—</div> : <ForteLines gauges={gauges} />}
    </>
  )
}

/**
 * v1's Shift snapshot card: the character at the frame under the pointer, its page strip, then the page, in the
 * page's portal host so the dock does not clip it. Locked (Space), it stays put, takes clicks and its text selects.
 */
export function StateCard({ hover, slots, timeline, locked, page, onPage }: Props) {
  const slot = slots.find((one) => one?.id === hover.character) ?? null
  if (slot === null) {
    return null
  }
  const title = `f${Number(hover.frame.toFixed(2))} · ${(hover.frame / SIXTY).toFixed(2)}s`
  return createPortal(
    <CharTooltip
      character={slot}
      title={title}
      className={locked ? 'sim-tt sim-state is-locked' : 'sim-tt sim-state'}
      style={{ left: hover.x + 14, top: hover.y - 12 }}
    >
      <div className="sim-state-pages">
        {STATE_PAGES.map((one) => (
          <button
            key={one}
            type="button"
            className={one === page ? 'sim-state-page is-active' : 'sim-state-page'}
            onClick={() => onPage(one)}
          >
            {LABELS[one]}
          </button>
        ))}
      </div>
      <div className="sim-state-divider" />
      <Page hover={hover} slots={slots} timeline={timeline} page={page} />
      <div className="sim-state-hint">
        {locked ? 'Locked · Space or Esc to let go · scroll for pages' : 'Space to lock · scroll for pages'}
      </div>
    </CharTooltip>,
    hover.host,
  )
}
