import { useMemo } from 'react'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { critSums, type CritSums } from '@/lib/sim/importHits'
import type { ImportInfo } from '@/lib/sim/runImport'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import type { Member } from '../../simTeam'
import { ImportBuilds } from './ImportBuilds'
import { ImportTiming } from './ImportTiming'
import { timingOf } from './rowTiming'
import './importTab.css'

export type ImportTabProps = {
  info: ImportInfo
  rows: SimRow[]
  team: Member[]
  timeline: SimTimeline | null
  builds: Map<number, CharacterBuild>
  onBuild: (id: number, build: CharacterBuild) => void
  onBuilds: (builds: Map<number, CharacterBuild>) => void
}

const EMPTY: CritSums = { hits: 0, matched: 0, recorded: 0, sim: 0 }

function whole(value: number): string {
  return Math.round(value).toLocaleString('en-US')
}

function against(sim: number, recorded: number): string {
  if (recorded === 0) {
    return ''
  }
  const part = (sim / recorded - 1) * 100
  return `${part >= 0 ? '+' : '−'}${Math.abs(part).toFixed(2)}%`
}

/** Sim minus recorded, signed. */
function diff(sim: number, recorded: number): string {
  const by = Math.round(sim) - Math.round(recorded)
  return by === 0 ? '0' : `${by > 0 ? '+' : '−'}${Math.abs(by).toLocaleString('en-US')}`
}

type CritLine = CritSums & { name: string }

function CritTable({ lines }: { lines: CritLine[] }) {
  return (
    <div className="import-damage">
      <span className="import-damage-head">Crit hits only</span>
      <span className="import-damage-head">Hits</span>
      <span className="import-damage-head">Recorded</span>
      <span className="import-damage-head">Sim</span>
      <span className="import-damage-head">Diff</span>
      <span className="import-damage-head" />
      {lines.map((line) => (
        <div className="import-damage-row" key={line.name}>
          <span>{line.name}</span>
          <span>
            {line.matched}/{line.hits}
          </span>
          <span>{whole(line.recorded)}</span>
          <span>{whole(line.sim)}</span>
          <span className="import-damage-part">{diff(line.sim, line.recorded)}</span>
          <span className="import-damage-part">{against(line.sim, line.recorded)}</span>
        </div>
      ))}
    </div>
  )
}

/** The recorded run: what it was, and its crit hits against the sim's crit value of the same hits, per character. */
type RunProps = { info: ImportInfo; rows: SimRow[]; team: Member[]; timeline: SimTimeline | null }

function RunBlock({ info, rows, team, timeline }: RunProps) {
  const { run } = info
  const sums = useMemo(() => critSums(rows, info.rowHits ?? {}, timeline?.hits ?? []), [rows, info, timeline])
  const when = run.startedAtMs === null ? null : new Date(run.startedAtMs).toLocaleString('en-US')
  const lines = run.team.map((member) => ({
    name: team.find((one) => one.id === member.character)?.short ?? member.name,
    ...(sums.get(member.character) ?? EMPTY),
  }))
  const total = lines.reduce(
    (all, one) => ({
      name: 'Total',
      hits: all.hits + one.hits,
      matched: all.matched + one.matched,
      recorded: all.recorded + one.recorded,
      sim: all.sim + one.sim,
    }),
    { name: 'Total', ...EMPTY },
  )
  const loose = info.hits?.counts['loose'] ?? 0
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Run</h3>
      <p className="import-note">
        {[run.label, when, `${whole(run.damage)} damage`].filter((part) => part !== null).join(' · ')}
      </p>
      <CritTable lines={[total, ...lines]} />
      <p className="import-note">
        Each hit that crit in the recording against the same hit’s crit damage in the sim. Hits: compared /
        recorded crit hits; a hit the sim does not play is left out of both sums.
        {loose > 0 && ` ${loose} more crit hits belong to no row and are not compared.`}
      </p>
      {info.notes.map((note) => (
        <p className="import-note" key={note}>
          {note}
        </p>
      ))}
    </section>
  )
}

/** The Import tab: the recorded run the rotation came from, the builds it was played with, and where the sim leaves it. */
export function ImportTab({ info, rows, team, timeline, builds, onBuild, onBuilds }: ImportTabProps) {
  const timing = useMemo(() => timingOf(rows, timeline), [rows, timeline])
  return (
    <div className="side-settings import-tab">
      <RunBlock info={info} rows={rows} team={team} timeline={timeline} />
      <section className="side-settings-group">
        <h3 className="side-settings-head">Builds in the run</h3>
        <ImportBuilds members={info.run.team} builds={builds} onBuild={onBuild} onBuilds={onBuilds} />
      </section>
      <section className="side-settings-group">
        <h3 className="side-settings-head">Timing against the recording</h3>
        <ImportTiming timing={timing} rows={rows} team={team} />
      </section>
    </div>
  )
}
