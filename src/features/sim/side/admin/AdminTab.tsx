import { useMemo } from 'react'
import { unnamedBuffs, type BuffPlace, type UnnamedBuff } from '@/lib/sim/unnamedBuffs'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { Button, Chip, EmptyNote, Link, toastSuccess, useBuffNames, useUrlFlag } from '@/ui'
import type { Member } from '../../simTeam'
import './adminTab.css'

/** where an unnamed buff shows with nothing switched on */
const SHOWN: readonly BuffPlace[] = ['Status', 'Hit breakdown']

type Props = { timeline: SimTimeline | null; team: Member[] }

function BuffLine({ buff, team }: { buff: UnnamedBuff; team: Member[] }) {
  const who = buff.characters.flatMap((id) => team.find((member) => member.id === id) ?? [])
  return (
    <div className="sim-admin-row">
      <Link href={`/admin/buffs?q=&id=${buff.id}`} target="_blank">
        {buff.id}
      </Link>
      <span className="sim-admin-who">
        {who.map((member) => (
          <span key={member.id} style={{ color: member.color }}>
            {member.short}
          </span>
        ))}
      </span>
      <span className="sim-admin-places">{buff.places.join(' · ')}</span>
    </div>
  )
}

/** The side panel's Admin tab: what the run shows that still needs an admin's hand; first, the buffs with no name. */
export function AdminTab({ timeline, team }: Props) {
  const names = useBuffNames()
  const [all, setAll] = useUrlFlag('adminbuffs')
  const found = useMemo(() => (timeline === null ? [] : unnamedBuffs(timeline, names)), [timeline, names])
  // an unnamed buff shows by its id only in a status's card and a hit's breakdown: the state card hides it unless All buffs is on
  const buffs = all ? found : found.filter((buff) => buff.places.some((place) => SHOWN.includes(place)))
  const copy = () => {
    void navigator.clipboard.writeText(buffs.map((buff) => buff.id).join('\n'))
    toastSuccess(`${buffs.length} buff ids copied`)
  }
  return (
    <section className="sim-admin">
      <div className="sim-admin-head">
        <h3 className="side-settings-head">Unnamed buffs · {buffs.length}</h3>
        <div className="sim-admin-tools">
          <Chip
            label="All buffs"
            isOn={all}
            onToggle={() => setAll(!all)}
            tooltip="Also the unnamed buffs that only show with the state card's All buffs on"
          />
          {buffs.length > 0 && <Button label="Copy ids" size="sm" onClick={copy} />}
        </div>
      </div>
      {buffs.length === 0 ? (
        <EmptyNote>Every buff this run shows{all ? '' : ' by itself'} has a name.</EmptyNote>
      ) : (
        buffs.map((buff) => <BuffLine key={buff.id} buff={buff} team={team} />)
      )}
    </section>
  )
}
