import { useState, type CSSProperties } from 'react'
import { DEFAULT_BUILD, type CharacterBuild } from '@/lib/sim/simBuild'
import { CharacterIcon, EchoSetView } from '@/ui'
import type { Member } from '../simTeam'
import type { Lists } from '../useSimLists'
import { SubsToggle } from './SubsToggle'
import type { MixSwitch } from './useMix'
import { ViewTools } from './ViewTools'
import '../team/team.css'
import '../team/modeTag.css'

type SlotProps = {
  member: Member
  build: CharacterBuild
  lists: Lists
  /** its place in the mix */
  at: number
  mix: MixSwitch
  open: boolean
  onOpen: () => void
}

/** The name with its sequence, then the weapon with its rank. */
function Info({ member, build, lists }: Pick<SlotProps, 'member' | 'build' | 'lists'>) {
  const weapon = lists.weapons.find((one) => one.id === (build.weapon?.id ?? member.defaultWeapon))
  return (
    <div className="team-char-info">
      <div className="team-char-row">
        <span className="team-char-btn">
          <span className="team-char-btn-name">{member.label}</span>
        </span>
        <span className="team-seq-chip">S{build.sequence}</span>
      </div>
      {weapon !== undefined && (
        <div className="team-weapon-row">
          <span className="team-weapon-btn">
            <span className="team-weapon-icon">
              <CharacterIcon icon={weapon.icon} name={weapon.name} size={18} bare />
            </span>
            <span className="team-weapon-name-text">{weapon.name}</span>
          </span>
          <span className="team-ref-chip">R{build.weapon?.rank ?? 1}</span>
        </div>
      )}
    </div>
  )
}

/** The sets' names, by their digit in the mix (who plays to those rolls). */
const SET_NAMES: Record<string, string> = { 0: 'ChemX32', 1: 'CN' }

/** The echo row: it opens the five echoes the member wears in the shown mix, and switches them. */
function Echoes({ member, build, lists, at, mix, open, onOpen }: SlotProps) {
  const main = lists.echoOptions.echoes.find((one) => one.id === build.echo)
  if (build.echoSet === null) {
    return null
  }
  return (
    <>
      <div className={open ? 'team-slot-echo-toggle is-open' : 'team-slot-echo-toggle'}>
        <button type="button" className="team-slot-echo-btn" aria-expanded={open} onClick={onOpen}>
          <span>Echo</span>
          <span className="echo-chevron" aria-hidden="true">
            ▾
          </span>
          <span className="echo-loaded-name">{SET_NAMES[mix.shown[at] ?? '0']}</span>
        </button>
        <SubsToggle member={at} mix={mix} />
      </div>
      {open && (
        <div className="team-slot-echo-panel">
          <EchoSetView
            set={build.echoSet}
            options={lists.echoOptions}
            main={main === undefined ? null : { name: main.name, icon: main.headIcon }}
            color={member.color}
          />
        </div>
      )}
    </>
  )
}

/** The editor's team card to read only. */
function Slot(props: SlotProps) {
  const { member, build, open } = props
  const mode = member.modes.length > 1 ? member.modes.find((one) => one.index === build.mode) : undefined
  return (
    <div className="team-slot-wrap">
      <div
        className={open ? 'team-slot is-echo-open' : 'team-slot'}
        style={{ '--char-color': member.color } as CSSProperties}
      >
        {mode !== undefined && <span className="team-mode-tag">{mode.short}</span>}
        <div className="team-slot-top">
          <div className="team-char-main">
            <span className="team-portrait">
              <CharacterIcon icon={member.icon} name={member.label} size={44} bare />
            </span>
            <Info {...props} />
          </div>
        </div>
        <Echoes {...props} />
      </div>
    </div>
  )
}

type Props = { team: Member[]; builds: Map<number, CharacterBuild> } & Pick<SlotProps, 'lists' | 'mix'>

/** The team's cards, one member's echoes open at a time, and the tools after them. */
export function ViewTeam({ team, builds, ...shared }: Props) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="team-picker-wrap rot-view-team">
      {team.map((member, at) => (
        <Slot
          key={member.id}
          member={member}
          at={at}
          build={builds.get(member.id) ?? DEFAULT_BUILD}
          open={open === member.id}
          onOpen={() => setOpen(open === member.id ? null : member.id)}
          {...shared}
        />
      ))}
      <ViewTools team={team} mix={shared.mix} />
    </div>
  )
}
