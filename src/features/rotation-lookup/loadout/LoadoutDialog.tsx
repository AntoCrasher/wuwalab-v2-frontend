import type { CSSProperties } from 'react'
import type { LookupMember, LookupRow } from '../lookupTypes'
import { characterOf, type Cast } from '../shared/cast'
import { LookGroup } from '../shared/DialogParts'
import { RotationDialog } from '../shared/RotationDialog'
import type { KitLists } from '../useKitLists'
import { echoName, modeName, sonataName, weaponName } from './loadoutNames'

type Kit = { cast: Cast; lists: KitLists }

const weaponText = ({ weapon }: LookupMember, lists: KitLists) =>
  weapon === null ? 'No weapon' : `${weaponName(lists, weapon.id)} · R${weapon.refinement}`

const echoText = ({ echo, echoCasts }: LookupMember, lists: KitLists) =>
  echo === null
    ? 'No main echo'
    : `${echoName(lists, echo)} · cast by ${echoCasts} row${echoCasts === 1 ? '' : 's'}`

const sonataText = ({ sonatas }: LookupMember, lists: KitLists) =>
  sonatas.length === 0
    ? 'No echoes'
    : sonatas.map((one) => `${sonataName(lists, one.id)} ${one.count}`).join(' · ')

function MemberNote({ member, cast, lists }: Kit & { member: LookupMember }) {
  const { color, railName } = characterOf(cast, member.character)
  const mode = modeName(lists, member.character, member.mode)
  return (
    <li className="lookup-hit" style={{ '--tone': color } as CSSProperties}>
      <span className="lookup-hit-line">
        <b style={{ color }}>{railName}</b>
        <span className="lookup-tag">S{member.sequence}</span>
        {mode !== null && <span className="lookup-tag">{mode}</span>}
      </span>
      <span>{weaponText(member, lists)}</span>
      <span>{echoText(member, lists)}</span>
      <span className="wl-dim">{sonataText(member, lists)}</span>
    </li>
  )
}

/** A rotation's team in full, a block per member in its color. */
export function LoadoutDialog({ row, cast, lists, onClose }: Kit & { row: LookupRow; onClose: () => void }) {
  return (
    <RotationDialog row={row} cast={cast} onClose={onClose}>
      <ul className="lookup-hits">
        {row.members.map((member) => (
          <MemberNote key={member.character} member={member} cast={cast} lists={lists} />
        ))}
      </ul>
      <LookGroup row={row} />
    </RotationDialog>
  )
}
