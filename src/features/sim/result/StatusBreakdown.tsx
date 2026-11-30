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
import { EmptyNote, Tooltip, useTerms } from '@/ui'
import type { Member } from '../simTeam'
import { damageOf } from '../timeline/hitGroups'
import { damageText } from './resultFormat'
import './statusBreakdown.css'

type Props = { timeline: SimTimeline; team: Member[]; average: boolean }

const KINDS: Record<StatusDamage['kind'], string> = { tick: 'Tick', detonate: 'Limit reached' }
const UNKNOWN_COLOR = '#8c8f99'

function termOf(lists: TermList[], status: number): { name: string; color: string } {
  const term = findTerm(lists, 'damage_subtype', status)
  return { name: term?.name ?? `Status ${status}`, color: term?.color ?? UNKNOWN_COLOR }
}

const colored = (color: string) => ({ '--char-color': color }) as CSSProperties
const none = <span className="bkd-none">—</span>

/** A character's stacks of a status; hovered, the rows they came from. */
function StackCell({ by }: { by: AppliedBy | undefined }) {
  if (by === undefined || by.stacks === 0) {
    return <td className="bkd-td">{none}</td>
  }
  const rows = by.rows.map((row) => `${row.name}  ×${row.stacks}`).join('\n')
  return (
    <td className="bkd-td">
      <Tooltip content={<span className="nsb-tip">{rows}</span>}>
        <span className="nsb-cell">{by.stacks}</span>
      </Tooltip>
    </td>
  )
}

type AppliedProps = { applied: StatusApplied[]; team: Member[]; lists: TermList[] }

/** The Full Breakdown's table for stacks: a column a character, a row a status, each cell the stacks it put on the enemy. */
function AppliedTable({ applied, team, lists }: AppliedProps) {
  const ofMember = (id: number) =>
    applied.reduce((sum, one) => sum + (one.by.find((by) => by.character === id)?.stacks ?? 0), 0)
  return (
    <table className="bkd-table">
      <thead>
        <tr>
          <th className="bkd-th nsb-th-label">Stacks applied</th>
          {team.map((member) => (
            <th key={member.id} className="bkd-th bkd-char" style={colored(member.color)}>
              {member.label}
            </th>
          ))}
          <th className="bkd-th bkd-total">Total</th>
        </tr>
      </thead>
      <tbody>
        {applied.map((one) => (
          <tr key={one.status}>
            <td className="bkd-td bkd-label" style={{ color: termOf(lists, one.status).color }}>
              {termOf(lists, one.status).name}
            </td>
            {team.map((member) => (
              <StackCell key={member.id} by={one.by.find((by) => by.character === member.id)} />
            ))}
            <td className="bkd-td bkd-total">{one.stacks}</td>
          </tr>
        ))}
        <tr className="bkd-row-total">
          <td className="bkd-td bkd-label">Total</td>
          {team.map((member) => (
            <td key={member.id} className="bkd-td" style={colored(member.color)}>
              {ofMember(member.id) > 0 ? ofMember(member.id) : none}
            </td>
          ))}
          <td className="bkd-td bkd-total">{applied.reduce((sum, one) => sum + one.stacks, 0)}</td>
        </tr>
      </tbody>
    </table>
  )
}

/** Each status's damage by the way the game deals it: how many, from how many stacks on average, the range, the sum. */
function DamageTable({ rows, lists }: { rows: StatusDamage[]; lists: TermList[] }) {
  return (
    <table className="bkd-table">
      <thead>
        <tr>
          <th className="bkd-th nsb-th-label">Damage</th>
          <th className="bkd-th">Count</th>
          <th className="bkd-th">Avg stacks</th>
          <th className="bkd-th">Min</th>
          <th className="bkd-th">Avg</th>
          <th className="bkd-th">Max</th>
          <th className="bkd-th bkd-total">Total</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={`${row.status} ${row.kind}`}>
            <td className="bkd-td bkd-label" style={{ color: termOf(lists, row.status).color }}>
              {termOf(lists, row.status).name}
              <span className="nsb-kind">{KINDS[row.kind]}</span>
            </td>
            <td className="bkd-td">×{row.count}</td>
            <td className="bkd-td">{row.stacks.toFixed(1)}</td>
            <td className="bkd-td bkd-misc-val">{damageText(row.min)}</td>
            <td className="bkd-td bkd-misc-val">{damageText(row.average)}</td>
            <td className="bkd-td bkd-misc-val">{damageText(row.max)}</td>
            <td className="bkd-td bkd-total">{damageText(row.total)}</td>
          </tr>
        ))}
        <tr className="bkd-row-total">
          <td className="bkd-td bkd-label" colSpan={6}>
            Total
          </td>
          <td className="bkd-td bkd-total">{damageText(rows.reduce((sum, row) => sum + row.total, 0))}</td>
        </tr>
      </tbody>
    </table>
  )
}

/**
 * The results' NS Breakdown tab, in the Full Breakdown's table: the stacks of each negative status each character put
 * on the enemy (a cell's hover lists the rows that did it), then each status's damage by the way the game deals it
 * (its timer's ticks, its detonations).
 */
export function StatusBreakdown({ timeline, team, average }: Props) {
  const { lists } = useTerms()
  const applied = statusApplied(timeline)
  const damage = statusDamage(timeline, (hit) => damageOf(hit, average))
  if (applied.length === 0 && damage.length === 0) {
    return <EmptyNote>No negative status in this rotation.</EmptyNote>
  }
  return (
    <div className="bkd nsb">
      {applied.length > 0 && <AppliedTable applied={applied} team={team} lists={lists} />}
      {damage.length > 0 && <DamageTable rows={damage} lists={lists} />}
    </div>
  )
}
