import type { ReactNode } from 'react'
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

type EntryProps = {
  type: { name: string; color: string }
  origin: string
  /** the origin's color: a character's; none for the status acting on its own */
  originColor?: string | undefined
  under: ReactNode
  count: string
  total: string
}

/** v1's NS entry (`.ns-entry`): the type beside the origin and the line under it, then the count and the total. */
function Entry({ type, origin, originColor, under, count, total }: EntryProps) {
  return (
    <div className="nsb-entry">
      <span className="nsb-type" style={{ color: type.color }}>
        {type.name}
      </span>
      <div className="nsb-body">
        <div className="nsb-origin" style={{ color: originColor }}>
          {origin}
        </div>
        <div className="nsb-under">{under}</div>
      </div>
      <span className="nsb-count">{count}</span>
      <span className="nsb-total">{total}</span>
    </div>
  )
}

/** v1's sub-section: a title, the column heads, the entries, what they add up to. */
function Section({ title, heads, total, children }: SectionProps) {
  return (
    <div className="nsb-section">
      <div className="nsb-title">{title}</div>
      <div className="nsb-heads">
        <span className="nsb-type">Type</span>
        <span className="nsb-body">{heads[0]}</span>
        <span className="nsb-count">{heads[1]}</span>
        <span className="nsb-total">{heads[2]}</span>
      </div>
      {children}
      <div className="nsb-sum">
        <span>Total</span>
        <span>{total}</span>
      </div>
    </div>
  )
}

type SectionProps = { title: string; heads: [string, string, string]; total: string; children: ReactNode }

/** The rows a character's stacks came from: `Skill: Utter Confession ×1 · Liberation: Dawn of Enlightenment ×8`. */
function rowsOf(by: AppliedBy): ReactNode {
  return by.rows.map((row, index) => (
    <span key={row.row ?? 'none'}>
      {index > 0 && <span className="nsb-sep"> · </span>}
      {row.name} <span className="nsb-x">×{row.stacks}</span>
    </span>
  ))
}

/** A status's kind of damage: the least, the average and the most of its hits, and the stacks they dealt from. */
function rangeOf(row: StatusDamage): ReactNode {
  const part = (label: string, value: string) => (
    <>
      <span className="nsb-label">{label}</span> {value}
    </>
  )
  return (
    <>
      {part('min', damageText(row.min))}
      <span className="nsb-sep"> · </span>
      {part('avg', damageText(row.average))}
      <span className="nsb-sep"> · </span>
      {part('max', damageText(row.max))}
      <span className="nsb-sep"> · </span>
      {part('avg stacks', row.stacks.toFixed(1))}
    </>
  )
}

type AppliedProps = { applied: StatusApplied[]; team: Member[]; lists: TermList[] }

/** The stacks each character put on the enemy, an entry per status and character, its rows on the line under. */
function AppliedSection({ applied, team, lists }: AppliedProps) {
  const stacks = applied.reduce((sum, one) => sum + one.stacks, 0)
  return (
    <Section title="Applied" heads={['By', 'Share', 'Stacks']} total={String(stacks)}>
      {applied.flatMap((one) =>
        one.by.map((by) => {
          const member = team.find((each) => each.id === by.character)
          return (
            <Entry
              key={`${one.status} ${by.character}`}
              type={termOf(lists, one.status)}
              origin={member?.label ?? 'Not a character'}
              originColor={member?.color}
              under={rowsOf(by)}
              count={one.stacks > 0 ? `${((by.stacks / one.stacks) * 100).toFixed(0)}%` : '—'}
              total={String(by.stacks)}
            />
          )
        }),
      )}
    </Section>
  )
}

/**
 * The results' NS Breakdown tab, laid out as v1's (NsSubSection): the stacks of each negative status each character
 * put on the enemy, with the rows they came from, then each status's damage by the way the game deals it (its
 * timer's ticks, its detonations).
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
      {applied.length > 0 && <AppliedSection applied={applied} team={team} lists={lists} />}
      {damage.length > 0 && (
        <Section
          title="Damage"
          heads={['Origin', 'Count', 'Total']}
          total={damageText(damage.reduce((sum, row) => sum + row.total, 0))}
        >
          {damage.map((row) => (
            <Entry
              key={`${row.status} ${row.kind}`}
              type={termOf(lists, row.status)}
              origin={KINDS[row.kind]}
              under={rangeOf(row)}
              count={`×${row.count}`}
              total={damageText(row.total)}
            />
          ))}
        </Section>
      )}
    </div>
  )
}
