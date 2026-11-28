import { useState, type CSSProperties } from 'react'
import { useUrlParam } from '@/ui'
import { DEFAULT_BUILD, MAX_LEVEL, type CharacterBuild } from '@/lib/sim/simBuild'
import type { SimTree } from '@/lib/sim/simTypes'
import { Slider, Switch, Tab, TabList } from '@/ui'
import { SettingRow } from './SettingRow'

/** A team member as the Characters tab needs it; `defaultWeapon`: the one it holds when none is picked (its signature). */
export type BuildMember = { id: number; label: string; color: string; tree: SimTree; defaultWeapon: number }

type BlockProps = { member: BuildMember; build: CharacterBuild; onChange: (build: CharacterBuild) => void }

type LevelProps = { label: string; value: number; max: number; onChange: (value: number) => void }

/** A drag's level, and the level it started from: it shows until the set level arrives (or it is set from elsewhere). */
type Held = { level: number; from: number }

/**
 * A level from 1 to its most, on a slider with the number beside it. While dragged it moves on its own; the level is
 * set once, when it is let go (each set rewrites the link and starts a run, which a drag would do at every step), and
 * the dragged level stays shown until the set one comes back, so the thumb never jumps back between them.
 */
function LevelSlider({ label, value, max, onChange }: LevelProps) {
  const [held, setHeld] = useState<Held | null>(null)
  const shown = held !== null && held.from === value ? held.level : value
  return (
    <Slider
      label={label}
      isLabelHidden
      min={1}
      max={max}
      step={1}
      width={180}
      valueDisplay="text"
      value={shown}
      onChange={(level: number) =>
        setHeld({ level, from: held !== null && held.from === value ? held.from : value })
      }
      onChangeEnd={(level: number) => {
        if (level !== value) {
          onChange(level)
        } else {
          setHeld(null)
        }
      }}
    />
  )
}

type ToggleProps = { name: string; hint: string; isOn: boolean; onToggle: (on: boolean) => void }

/** A toggle as its own setting row: what it is on top, its name under it. */
function ToggleRow({ name, hint, isOn, onToggle }: ToggleProps) {
  return (
    <SettingRow name={name} hint={hint}>
      <Switch label={`${name}: ${hint}`} isLabelHidden value={isOn} onChange={onToggle} />
    </SettingRow>
  )
}

/** Its stat node groups (the four outer nodes, the four inner ones) and its inherent skills, a row each. */
function Toggles({ member, build, onChange }: BlockProps) {
  const { stats, inherents } = member.tree
  return (
    <>
      {stats.outer !== '' && (
        <ToggleRow
          name="Stat Nodes"
          hint={`${stats.outer} ×4`}
          isOn={build.outer}
          onToggle={(outer) => onChange({ ...build, outer })}
        />
      )}
      {stats.inner !== '' && (
        <ToggleRow
          name="Stat Nodes"
          hint={`${stats.inner} ×4`}
          isOn={build.inner}
          onToggle={(inner) => onChange({ ...build, inner })}
        />
      )}
      {inherents.map((inherent, index) => (
        <ToggleRow
          key={inherent.skill}
          name="Inherent Skill"
          hint={inherent.name}
          isOn={build.inherents[index] ?? true}
          onToggle={(on) =>
            onChange({ ...build, inherents: build.inherents.map((was, at) => (at === index ? on : was)) })
          }
        />
      ))}
    </>
  )
}

/** One team member: its level, its five upgradable skills (the slot on top, the skill's name under it), its toggles. */
function MemberBlock({ member, build, onChange }: BlockProps) {
  // the weapon it holds: the picked one, else its default at level 90, R1
  const weapon = build.weapon ?? { id: member.defaultWeapon, level: MAX_LEVEL, rank: 1 }
  const setSkill = (skill: number, max: number, level: number) => {
    const { [skill]: _, ...others } = build.skills
    onChange({ ...build, skills: level === max ? others : { ...build.skills, [skill]: level } })
  }
  return (
    <section className="side-settings-group" style={{ '--char-color': member.color } as CSSProperties}>
      <SettingRow name="Level" hint="Character">
        <LevelSlider
          label={`${member.label} level`}
          value={build.level}
          max={MAX_LEVEL}
          onChange={(level) => onChange({ ...build, level })}
        />
      </SettingRow>
      <SettingRow name="Weapon level" hint="Weapon">
        <LevelSlider
          label={`${member.label} weapon level`}
          value={weapon.level}
          max={MAX_LEVEL}
          onChange={(level) => onChange({ ...build, weapon: { ...weapon, level } })}
        />
      </SettingRow>
      {member.tree.skills.map((skill) => (
        <SettingRow key={skill.skill} name={skill.slot} hint={skill.name}>
          <LevelSlider
            label={`${skill.name} level`}
            value={build.skills[skill.skill] ?? skill.maxLevel}
            max={skill.maxLevel}
            onChange={(level) => setSkill(skill.skill, skill.maxLevel, level)}
          />
        </SettingRow>
      ))}
      <Toggles member={member} build={build} onChange={onChange} />
    </section>
  )
}

type Props = {
  members: BuildMember[]
  builds: Map<number, CharacterBuild>
  onBuild: (id: number, build: CharacterBuild) => void
}

/**
 * The side panel's Characters tab: a sub-tab per team member (the open one in the link, `?member=`), its skill tree as the game's shows it. The skill levels set the
 * level each hit's damage row is read at; the stat nodes and inherent skills take effect as the sim gains stats and
 * their passives.
 */
export function CharactersTab({ members, builds, onBuild }: Props) {
  const [picked, setPicked] = useUrlParam<string>('member', '')
  const member = members.find((one) => String(one.id) === picked) ?? members[0]
  if (member === undefined) {
    return null
  }
  return (
    <div className="side-settings">
      <div className="side-build-tabs">
        <TabList
          value={String(member.id)}
          onChange={(next) => setPicked(next === String(members[0]?.id) ? '' : next)}
          size="sm"
          hasDivider={false}
        >
          {members.map((one) => (
            <Tab key={one.id} value={String(one.id)} label={one.label} />
          ))}
        </TabList>
      </div>
      <MemberBlock
        member={member}
        build={builds.get(member.id) ?? DEFAULT_BUILD}
        onChange={(build) => onBuild(member.id, build)}
      />
    </div>
  )
}
