import { useMemo } from 'react'
import type { CharacterBuild } from '@/lib/sim/simBuild'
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

function whole(value: number): string {
  return Math.round(value).toLocaleString('en-US')
}

function against(sim: number | undefined, recorded: number | undefined): string {
  if (sim === undefined || recorded === undefined || recorded === 0) {
    return ''
  }
  const part = (sim / recorded - 1) * 100
  return `${part >= 0 ? '+' : '−'}${Math.abs(part).toFixed(0)}%`
}

/** The recorded run: what it was, and its damage against the sim's, in total and per character. */
function RunBlock({ info, timeline }: { info: ImportInfo; timeline: SimTimeline | null }) {
  const { run } = info
  const result = timeline?.result
  const when = run.startedAtMs === null ? null : new Date(run.startedAtMs).toLocaleString('en-US')
  const lines = [
    { name: 'Total', recorded: run.damage, sim: result?.totalDamage },
    ...run.team.map((member) => ({
      name: member.name,
      recorded: member.damage,
      sim: result?.members.find((one) => one.character === member.character)?.damage,
    })),
  ]
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Run</h3>
      <p className="import-note">{[run.label, when].filter((part) => part !== null).join(' · ')}</p>
      <div className="import-damage">
        <span className="import-damage-head" />
        <span className="import-damage-head">Recorded</span>
        <span className="import-damage-head">Sim</span>
        <span className="import-damage-head" />
        {lines.map((line) => (
          <div className="import-damage-row" key={line.name}>
            <span>{line.name}</span>
            <span>{line.recorded === undefined ? '' : whole(line.recorded)}</span>
            <span>{line.sim === undefined ? '' : whole(line.sim)}</span>
            <span className="import-damage-part">{against(line.sim, line.recorded)}</span>
          </div>
        ))}
      </div>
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
      <RunBlock info={info} timeline={timeline} />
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
