import { Fragment, useState, type CSSProperties, type ReactNode } from 'react'
import { CharacterIcon } from '@/ui'
import type { Member } from '../../simTeam'
import { groupsOf, type Listed } from './presetGroups'

type FolderProps = {
  members: Member[]
  count: number
  open: boolean
  onOpen: () => void
  children: ReactNode
}

/** A character's folder: its head (icons, names, how many presets) opens and closes it, its presets sit indented under it. */
function Folder({ members, count, open, onOpen, children }: FolderProps) {
  const tint = { '--char-color': members[0]?.color ?? 'transparent' } as CSSProperties
  return (
    <div className={open ? 'sim-preset-folder is-open' : 'sim-preset-folder'} style={tint}>
      <button type="button" className="sim-preset-folder-head" aria-expanded={open} onClick={onOpen}>
        <span className="sim-preset-folder-icons">
          {members.map((member) => (
            <CharacterIcon key={member.id} icon={member.icon} name={member.label} size={28} />
          ))}
        </span>
        <span className="sim-preset-folder-names">
          {members.map((member) => (
            <span key={member.id} style={{ color: `color-mix(in srgb, ${member.color} 72%, var(--text))` }}>
              {member.short}
            </span>
          ))}
        </span>
        <span className="sim-preset-folder-count">
          {count} {count === 1 ? 'preset' : 'presets'}
        </span>
        <span className="sim-preset-folder-chevron" aria-hidden="true">
          ▸
        </span>
      </button>
      {open && <div className="sim-preset-folder-body">{children}</div>}
    </div>
  )
}

type GroupsProps = {
  head: string
  listed: Listed[]
  people: Member[]
  line: (one: Listed) => ReactNode
  /** its folders start open */
  startOpen: boolean
  /** every folder open, whatever was switched: a search is on */
  allOpen: boolean
}

/** One of the two lists (loadable, not loadable): its presets under their characters' heads. */
export function PresetGroups({ head, listed, people, line, startOpen, allOpen }: GroupsProps) {
  // the folders switched from how the list starts (open: the loadable ones)
  const [flipped, setFlipped] = useState<ReadonlySet<string>>(new Set())
  if (listed.length === 0) {
    return null
  }
  const flip = (key: string) =>
    setFlipped(new Set(flipped.has(key) ? [...flipped].filter((one) => one !== key) : [...flipped, key]))
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">
        {head} · {listed.length}
      </h3>
      {groupsOf(listed, people).map(({ key, members, listed: ones }) => (
        <Folder
          key={key}
          members={members}
          count={ones.length}
          open={allOpen || flipped.has(key) !== startOpen}
          onOpen={() => flip(key)}
        >
          {ones.map((one) => (
            <Fragment key={one.preset.id}>{line(one)}</Fragment>
          ))}
        </Folder>
      ))}
    </section>
  )
}
