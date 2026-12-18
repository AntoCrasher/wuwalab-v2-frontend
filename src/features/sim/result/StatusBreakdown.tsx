import type { CSSProperties } from 'react'
import { findTerm, type TermList } from '@/lib/terms'
import {
  statusApplied,
  statusDamage,
  type AppliedBy,
  type StatusApplied,
  type StatusDamage,
} from '@/lib/sim/simStatusBreakdown'
import { statusTint } from '@/lib/sim/statusColors'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { Chip, EmptyNote, Tooltip, useBuffNames, useTerms } from '@/ui'
import type { Member } from '../simTeam'
import { useStatusLogs } from '../statusLogs'
import { damageOf } from '../timeline/hitGroups'
import { damageText } from './resultFormat'
import './statusBreakdown.css'

/** `scope`: the selected rows' length when the timeline is only theirs, shown beside the switches */
type Props = { timeline: SimTimeline; team: Member[]; average: boolean; scope?: string | null }

const UNKNOWN_COLOR = '#8c8f99'

function termOf(lists: TermList[], status: number): { name: string; color: string } {
  const term = findTerm(lists, 'damage_subtype', status)
  return { name: term?.name ?? `Status ${status}`, color: statusTint(status, term?.color) }
}

const colored = (color: string) => ({ '--char-color': color }) as CSSProperties

function Tile({ label, value, tip }: { label: string; value: string; tip?: string }) {
  const figure = <span className="sim-bstat-val">{value}</span>
  // the hover goes on the number alone: around the whole figure, its wrapper made it a last child and took its rule
  return (
    <div className="sim-bstat">
      <span className="sim-bstat-label">{label}</span>
      {tip === undefined ? (
        figure
      ) : (
        <Tooltip content={<span className="nsb-tip">{tip}</span>}>{figure}</Tooltip>
      )}
    </div>
  )
}

/** A status's numbers: its damage (hovered: the least, average and most), how often it dealt, from how many stacks, the stacks applied. */
function Tiles({ damage, stacks }: { damage: StatusDamage[]; stacks: number }) {
  const count = damage.reduce((sum, row) => sum + row.count, 0)
  const total = damage.reduce((sum, row) => sum + row.total, 0)
  const dealt = damage.reduce((sum, row) => sum + row.stacks * row.count, 0)
  const range =
    count === 0
      ? undefined
      : `min ${damageText(Math.min(...damage.map((row) => row.min)))}\navg ${damageText(total / count)}\nmax ${damageText(Math.max(...damage.map((row) => row.max)))}`
  const detonations = damage.find((row) => row.kind === 'detonate')?.count ?? 0
  return (
    <div className="sim-block-nums nsb-figures">
      <Tile label="Damage" value={count === 0 ? '—' : damageText(total)} {...(range ? { tip: range } : {})} />
      <Tile label={detonations > 0 ? 'Ticks + detonations' : 'Ticks'} value={String(count)} />
      <Tile label="Avg stacks" value={count === 0 ? '—' : (dealt / count).toFixed(1)} />
      <Tile label="Applied" value={String(stacks)} />
    </div>
  )
}

/** The stacks each ability applied over the run, one line an ability (every cast of it summed), in first-cast order. */
function stacksByName(rows: { name: string; stacks: number }[]): Map<string, number> {
  const totals = new Map<string, number>()
  for (const row of rows) {
    totals.set(row.name, (totals.get(row.name) ?? 0) + row.stacks)
  }
  return totals
}

/** One character's stacks of the status: its name, a bar of its share, the count; hovered, the rows they came from. */
function AppliedLine({ by, total, team }: { by: AppliedBy; total: number; team: Member[] }) {
  const member = team.find((one) => one.id === by.character)
  const share = total > 0 ? (by.stacks / total) * 100 : 0
  const rows = [...stacksByName(by.rows)].map(([name, stacks]) => `${name}  ×${stacks}`).join('\n')
  return (
    <Tooltip content={<span className="nsb-tip">{rows}</span>}>
      <div className="nsb-line" style={colored(member?.color ?? UNKNOWN_COLOR)}>
        <span className="nsb-who">{member?.label ?? 'Not a character'}</span>
        <span className="nsb-bar">
          <span style={{ width: `${share.toFixed(1)}%` }} />
        </span>
        <span className="nsb-share">{share.toFixed(0)}%</span>
        <span className="nsb-stacks">{by.stacks}</span>
      </div>
    </Tooltip>
  )
}

type BlockProps = {
  status: number
  applied: StatusApplied | undefined
  damage: StatusDamage[]
  team: Member[]
}

/** One status: its name, its numbers as tiles, then who applied its stacks. */
function StatusBlock({ status, applied, damage, team }: BlockProps) {
  const { lists } = useTerms()
  const term = termOf(lists, status)
  return (
    <section className="nsb-status">
      <h3 className="nsb-name" style={{ color: term.color }}>
        {term.name}
      </h3>
      <Tiles damage={damage} stacks={applied?.stacks ?? 0} />
      {(applied?.by ?? []).map((by) => (
        <AppliedLine key={by.character ?? 'none'} by={by} total={applied?.stacks ?? 0} team={team} />
      ))}
    </section>
  )
}

/** v1's three log switches: which status rows and lines the table shows under its actions. */
function LogSwitches({ scope }: { scope: string | null }) {
  const logs = useStatusLogs()
  return (
    <div className="nsb-logs">
      <Chip label="Tick logs" isOn={logs.ticks} onToggle={() => logs.setTicks(!logs.ticks)} />
      <Chip
        label="Detonation logs"
        isOn={logs.detonations}
        onToggle={() => logs.setDetonations(!logs.detonations)}
      />
      <Chip label="Stack logs" isOn={logs.stacks} onToggle={() => logs.setStacks(!logs.stacks)} />
      {scope !== null && <span className="nsb-scope">Selection · {scope}</span>}
    </div>
  )
}

/**
 * The results' NS Breakdown tab: a block per negative status: its damage, how often it dealt and from how many stacks,
 * the stacks applied, then each character's share of them (a line's hover lists what applied them). Of the selected
 * rows alone while rows are selected.
 */
export function StatusBreakdown({ timeline, team, average, scope = null }: Props) {
  const applied = statusApplied(timeline, useBuffNames())
  const damage = statusDamage(timeline, (hit) => damageOf(hit, average))
  const ids = [...new Set([...applied.map((one) => one.status), ...damage.map((row) => row.status)])]
  if (ids.length === 0) {
    return (
      <EmptyNote>No negative status in {scope === null ? 'this rotation' : 'the selected rows'}.</EmptyNote>
    )
  }
  return (
    <div className="nsb">
      <LogSwitches scope={scope} />
      {ids.map((status) => (
        <StatusBlock
          key={status}
          status={status}
          applied={applied.find((one) => one.status === status)}
          damage={damage.filter((row) => row.status === status)}
          team={team}
        />
      ))}
    </div>
  )
}
