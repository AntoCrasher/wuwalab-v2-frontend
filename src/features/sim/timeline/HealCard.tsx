import type { ReactNode } from 'react'
import type { LaneSlot } from '@/lib/sim/simLayout'
import { HEAL_COLORS, HEAL_LABELS, type HealBreakdown, type SimHeal } from '@/lib/sim/simHeals'
import { STAT_NAMES } from '@/lib/sim/statNames'
import { CharTooltip, useBuffNames } from '@/ui'
import { atText, frameText } from './cardFormat'
import './statusCard.css'
import './healCard.css'

type Props = { frame: number; heals: SimHeal[]; slots: LaneSlot[]; x: number; y: number }

// v1 colors.js: MISC_COLOR
const MISC = { label: 'MISC', color: '#9875d4' }
/** the game's rates are out of 10000 */
const RATE = 100
const FULL = 10000

/** One source's events of the moment: the same giver, buff and kind on each of its targets. */
type Group = { first: SimHeal; targets: number[] }

function groupsOf(heals: SimHeal[]): Group[] {
  const groups = new Map<string, Group>()
  for (const heal of heals) {
    const key = `${heal.kind}:${heal.by}:${heal.buff ?? heal.id}:${heal.amount}`
    const group = groups.get(key) ?? { first: heal, targets: [] }
    group.targets.push(heal.target)
    groups.set(key, group)
  }
  return [...groups.values()]
}

const whole = (value: number) => Math.round(value).toLocaleString('en-US')
const percent = (value: number) => `${Number((value / RATE).toFixed(2))}%`

/** The formula as the game works it: the stat's share, the flat base, then the healing bonus (formula types 0 and 1). */
function formulaText({ attribute, stat, rate, base, bonus }: HealBreakdown): string {
  const name = STAT_NAMES[attribute] ?? `Attribute ${attribute}`
  const share = `${whole(stat)} ${name} × ${percent(rate)}`
  const sum = base === 0 ? share : `${share} + ${whole(base)}`
  return bonus === undefined || bonus === 0 ? sum : `(${sum}) × Healing Bonus ${percent(FULL + bonus)}`
}

function Who({ id, slots }: { id: number; slots: LaneSlot[] }) {
  const slot = slots.find((one) => one?.id === id)
  return <span style={{ color: slot?.color }}>{slot?.label ?? `Character ${id}`}</span>
}

/** The targets: "Team" when it is every member, else their names. */
function Targets({ targets, slots }: { targets: number[]; slots: LaneSlot[] }) {
  const team = slots.filter((slot) => slot !== null)
  if (team.length > 1 && team.every((slot) => targets.includes(slot.id))) {
    return <>Team</>
  }
  return targets.map((id, index) => (
    <span key={id}>
      {index > 0 && ', '}
      <Who id={id} slots={slots} />
    </span>
  ))
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="sim-kv">
      <span className="sim-kv-label">{label}</span>
      <span className="sim-kv-value">{children}</span>
    </div>
  )
}

/**
 * A source's block: its kind and the buff that ran it with the amount, then who gave it, who got it (each the
 * amount), how long a shield was up, and how the game worked the amount out.
 */
function GroupLine({ group, slots }: { group: Group; slots: LaneSlot[] }) {
  const names = useBuffNames()
  const { first, targets } = group
  const source = first.buff === null ? null : (names?.[String(first.buff)]?.name ?? null)
  const color = HEAL_COLORS[first.kind]
  return (
    <div className="status-card-group">
      <div className="heal-card-head">
        <span className="heal-card-kind" style={{ color }}>
          {HEAL_LABELS[first.kind]}
        </span>
        <span className="heal-card-source">{source ?? ''}</span>
        <span className="heal-card-amount" style={{ color }}>
          {first.kind === 'cost' ? '−' : ''}
          {whole(first.amount)}
        </span>
      </div>
      <Row label="By">
        <Who id={first.by} slots={slots} />
      </Row>
      <Row label={targets.length > 1 ? 'To (each)' : 'To'}>
        <Targets targets={targets} slots={slots} />
      </Row>
      {first.end !== undefined && <Row label="Up for">{frameText(first.end - first.seen)}</Row>}
      {first.breakdown !== null && <Row label="Formula">{formulaText(first.breakdown)}</Row>}
    </div>
  )
}

/**
 * v1's MISC tooltip for the heal lane (timeline_tooltips.js 282-330): the moment's heals, shields and HP costs, each
 * by who gave it and through what, with the amount and how the game worked it out.
 */
export function HealCard({ frame, heals, slots, x, y }: Props) {
  return (
    <CharTooltip
      character={MISC}
      title={atText(frame)}
      className="sim-tt status-card"
      style={{ left: x + 14, top: y - 12 }}
    >
      {groupsOf(heals).map((group) => (
        <GroupLine
          key={`${group.first.kind} ${group.first.by} ${group.first.id}`}
          group={group}
          slots={slots}
        />
      ))}
    </CharTooltip>
  )
}
