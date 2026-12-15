import type { CSSProperties } from 'react'
import { echoRegen } from '@/lib/echo/echoRegen'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimEnergy } from '@/lib/sim/simEnergy'
import { HoverCard } from '@/ui'
import type { Member } from '../simTeam'
import { energyRow, type EnergyRow } from './energyRows'
import './energyBlock.css'

function Meter({ row }: { row: EnergyRow }) {
  return (
    <div className="sim-energy-meter">
      <div className="sim-energy-base" style={{ width: `${row.baseWidth}%` }} />
      <div className="sim-energy-echo" style={{ left: `${row.baseWidth}%`, width: `${row.echoWidth}%` }} />
      {row.tickAt !== null && <div className="sim-energy-tick" style={{ left: `${row.tickAt}%` }} />}
    </div>
  )
}

function Lines({ row }: { row: EnergyRow }) {
  return (
    <div className="sim-energy-tip">
      {row.lines.map((line) => (
        <div key={line.label} className="sim-energy-line">
          <span>{line.label}</span>
          <span className={line.warn ? 'is-short' : undefined}>{line.value}</span>
        </div>
      ))}
    </div>
  )
}

function MemberRow({ member, row }: { member: Member; row: EnergyRow }) {
  return (
    <HoverCard content={<Lines row={row} />}>
      <div
        className={row.short ? 'sim-energy-row is-short' : 'sim-energy-row'}
        style={{ '--char-color': member.color } as CSSProperties}
      >
        <div className="sim-share-name">
          <span className="char-glow">{member.label}</span>
        </div>
        <Meter row={row} />
        <div className="sim-energy-val sim-energy-needs">{row.needs}</div>
        <div className="sim-energy-val">{row.buffs}</div>
        <div className="sim-energy-val sim-energy-build">{row.build}</div>
        <div className={`sim-energy-note is-${row.tone}`}>{row.note}</div>
      </div>
    </HoverCard>
  )
}

type Props = {
  energy: SimEnergy[]
  team: Member[]
  builds: Map<number, CharacterBuild>
  options: EchoOptions
}

/** v1's Energy Regen block: each member's against its hungriest Liberation, on the echoes it wears. */
export function EnergyBlock({ energy, team, builds, options }: Props) {
  const rows = team.flatMap((member) => {
    const facts = energy.find((one) => one.character === member.id)
    const row = facts && energyRow(facts, echoRegen(builds.get(member.id)?.echoSet ?? [], options))
    return row ? [{ member, row }] : []
  })
  if (rows.length === 0) {
    return null
  }
  return (
    <div className="sim-block-energy">
      <div className="sim-energy-row sim-energy-head">
        <div className="sim-chart-title">Energy Regen</div>
        <div />
        <div className="sim-energy-col">Needs</div>
        <div className="sim-energy-col">Buffs</div>
        <div className="sim-energy-col">Build</div>
        <div />
      </div>
      {rows.map(({ member, row }) => (
        <MemberRow key={member.id} member={member} row={row} />
      ))}
    </div>
  )
}
