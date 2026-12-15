import type { CSSProperties, ReactNode } from 'react'
import type { SimTimeline } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'
import { DamageOverTime } from './DamageOverTime'
import { bigText, damageText, shareText } from './resultFormat'
import type { ResultColumn, ResultTotals } from './resultColumns'

function Stat({ label, accent, children }: { label: string; accent?: boolean; children: ReactNode }) {
  return (
    <div className="sim-bstat">
      <span className="sim-bstat-label">{label}</span>
      <span className={accent ? 'sim-bstat-val is-accent' : 'sim-bstat-val'}>{children}</span>
    </div>
  )
}

/** One share row: the name in its color with its build chip, its bar, share and damage. */
function ShareRow({ column }: { column: ResultColumn }) {
  return (
    <div className="sim-share-row">
      <div className="sim-share-name">
        <span className="char-glow" style={{ '--char-color': column.color } as CSSProperties}>
          {column.name}
        </span>
        {column.tag !== '' && <span className="build-tag">{column.tag}</span>}
      </div>
      <div className="sim-share-bar-wrap">
        <div className="sim-share-bar" style={{ width: shareText(column.share), background: column.color }} />
      </div>
      <div className="sim-share-pct">{shareText(column.share)}</div>
      <div className="sim-share-dmg">{damageText(column.damage)}</div>
    </div>
  )
}

type Props = {
  timeline: SimTimeline
  team: Member[]
  columns: ResultColumn[]
  meta: string[]
  /** the run's figures and the toolbar's Avg. crit they follow */
  totals: ResultTotals
  average: boolean
  /** the loop's figures; null: no loop */
  loop: ResultTotals | null
  /** whether the round ran its 2:00: a shorter rotation's figures are its own, not 2-minute ones */
  full: boolean
  /** the Energy Regen block, between the shares and the chart */
  children: ReactNode
}

/**
 * v1's results block: the headline figures, each member's share of the damage (biggest first, Misc last), and the
 * damage over time.
 */
export function ResultSummary({
  timeline,
  team,
  columns,
  meta,
  totals,
  average,
  loop,
  full,
  children,
}: Props) {
  const shares = columns.filter((column) => column.damage > 0)
  const ranked = [
    ...shares.filter((column) => column.frames !== null).sort((a, b) => b.damage - a.damage),
    ...shares.filter((column) => column.frames === null),
  ]
  return (
    <div className="sim-block">
      <div className="sim-block-stats">
        {meta.length > 0 && <div className="sim-block-meta">{meta.join(' · ')}</div>}
        <div className="sim-block-nums">
          <Stat label={full ? '2-Min DPS' : 'DPS'} accent>
            {damageText(totals.dps)}
          </Stat>
          <Stat label={full ? '2-Min DPR' : 'DPR'} accent>
            {bigText(totals.damage)}
          </Stat>
          {loop !== null && <Stat label="Loop DPS">{damageText(loop.dps)}</Stat>}
          {loop !== null && <Stat label="Loop DPR">{bigText(loop.damage)}</Stat>}
        </div>
      </div>
      {ranked.length > 0 && (
        <div className="sim-block-share">
          {ranked.map((column) => (
            <ShareRow key={column.key} column={column} />
          ))}
        </div>
      )}
      {children}
      <DamageOverTime timeline={timeline} team={team} average={average} />
    </div>
  )
}
