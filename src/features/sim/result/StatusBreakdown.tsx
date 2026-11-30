import type { CSSProperties } from 'react'
import { findTerm, type TermList } from '@/lib/terms'
import {
  statusApplied,
  statusDamage,
  type AppliedBy,
  type StatusApplied,
  type StatusDamage,
} from '@/lib/sim/simStatusBreakdown'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { EmptyNote, useTerms } from '@/ui'
import type { Member } from '../simTeam'
import { damageOf } from '../timeline/hitGroups'
import { damageText } from './resultFormat'
import './statusBreakdown.css'

type Props = { timeline: SimTimeline; team: Member[]; average: boolean }

const KINDS: Record<StatusDamage['kind'], string> = { tick: 'Period tick', detonate: 'Limit reached' }
const UNKNOWN_COLOR = '#8c8f99'

function termOf(lists: TermList[], status: number): { name: string; color: string } {
  const term = findTerm(lists, 'damage_subtype', status)
  return { name: term?.name ?? `Status ${status}`, color: term?.color ?? UNKNOWN_COLOR }
}

const colored = (color: string) => ({ '--char-color': color }) as CSSProperties

/** One character's stacks of a status: its name in its color, its share of the status's stacks as a bar, then its rows. */
function CharacterRows({ by, total, team }: { by: AppliedBy; total: number; team: Member[] }) {
  const member = team.find((one) => one.id === by.character)
  const share = total > 0 ? by.stacks / total : 0
  return (
    <>
      <tr className="nsb-char" style={colored(member?.color ?? UNKNOWN_COLOR)}>
        <td className="bkd-td nsb-name">
          {member?.label ?? 'Not a character'}
          <span className="nsb-bar">
            <span style={{ width: `${(share * 100).toFixed(1)}%` }} />
          </span>
        </td>
        <td className="bkd-td nsb-share">{`${(share * 100).toFixed(0)}%`}</td>
        <td className="bkd-td bkd-total">{by.stacks}</td>
      </tr>
      {by.rows.map((row) => (
        <tr key={row.row ?? 'none'} className="nsb-row">
          <td className="bkd-td nsb-ability">{row.name}</td>
          <td className="bkd-td" />
          <td className="bkd-td">{row.stacks}</td>
        </tr>
      ))}
    </>
  )
}

/** A status's stacks by who applied them: the stacks that landed on the enemy (an order past the limit lands fewer). */
function Applied({ one, team, lists }: { one: StatusApplied; team: Member[]; lists: TermList[] }) {
  const term = termOf(lists, one.status)
  return (
    <table className="bkd-table nsb-table">
      <thead>
        <tr>
          <th className="bkd-th nsb-status" style={{ color: term.color }}>
            {term.name}
          </th>
          <th className="bkd-th">Share</th>
          <th className="bkd-th bkd-total">Stacks</th>
        </tr>
      </thead>
      <tbody>
        {one.by.map((by) => (
          <CharacterRows key={by.character ?? 'none'} by={by} total={one.stacks} team={team} />
        ))}
        <tr className="bkd-row-total">
          <td className="bkd-td bkd-label">Total</td>
          <td className="bkd-td" />
          <td className="bkd-td bkd-total">{one.stacks}</td>
        </tr>
      </tbody>
    </table>
  )
}

/** Each status's damage by kind: how many, the stacks they dealt from on average, the least, average and most, the sum. */
function Damage({ rows, lists }: { rows: StatusDamage[]; lists: TermList[] }) {
  const total = rows.reduce((sum, row) => sum + row.total, 0)
  return (
    <table className="bkd-table nsb-table">
      <thead>
        <tr>
          <th className="bkd-th nsb-status">Type</th>
          <th className="bkd-th nsb-left">Kind</th>
          <th className="bkd-th">Count</th>
          <th className="bkd-th">Avg stacks</th>
          <th className="bkd-th">Min / Avg / Max</th>
          <th className="bkd-th bkd-total">Total</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={`${row.status} ${row.kind}`}>
            <td className="bkd-td nsb-name" style={{ color: termOf(lists, row.status).color }}>
              {termOf(lists, row.status).name}
            </td>
            <td className="bkd-td nsb-left">{KINDS[row.kind]}</td>
            <td className="bkd-td">×{row.count}</td>
            <td className="bkd-td">{row.stacks.toFixed(1)}</td>
            <td className="bkd-td nsb-range">
              {damageText(row.min)} / {damageText(row.average)} / {damageText(row.max)}
            </td>
            <td className="bkd-td bkd-total">{damageText(row.total)}</td>
          </tr>
        ))}
        <tr className="bkd-row-total">
          <td className="bkd-td bkd-label" colSpan={5}>
            Total
          </td>
          <td className="bkd-td bkd-total">{damageText(total)}</td>
        </tr>
      </tbody>
    </table>
  )
}

/**
 * The results' NS Breakdown tab: how many stacks of each negative status each character put on the enemy (and with
 * which rows), then each status's damage by the way the game deals it (its timer's ticks, its detonations).
 */
export function StatusBreakdown({ timeline, team, average }: Props) {
  const { lists } = useTerms()
  const applied = statusApplied(timeline)
  const damage = statusDamage(timeline, (hit) => damageOf(hit, average))
  if (applied.length === 0 && damage.length === 0) {
    return <EmptyNote>No negative status in this rotation.</EmptyNote>
  }
  return (
    <div className="nsb">
      <div className="nsb-head">Applied</div>
      {applied.map((one) => (
        <Applied key={one.status} one={one} team={team} lists={lists} />
      ))}
      {damage.length > 0 && (
        <>
          <div className="nsb-head">Damage</div>
          <Damage rows={damage} lists={lists} />
        </>
      )}
    </div>
  )
}
