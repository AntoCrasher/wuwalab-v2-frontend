import { whole } from '../rotations/rotationFigures'
import { characterOf, type Cast } from '../shared/cast'
import { changeText, percentText, toneOf } from './changeFormat'
import type { CheckDetail } from './checkDetail'
import { percentOf } from './findings'

type Member = CheckDetail['members'][number]

function MemberLine({ member, cast }: { member: Member; cast: Cast }) {
  const { character, before, after } = member
  const one = character === null ? null : characterOf(cast, character)
  const change = after - before
  return (
    <div className="outdated-line">
      <b style={one === null ? {} : { color: one.color }}>{one?.railName ?? 'Misc'}</b>
      <span className="wl-dim">{whole(before)}</span>
      <span>{whole(after)}</span>
      {change === 0 ? (
        <span className="wl-dim">same</span>
      ) : (
        <span className={toneOf(change)}>
          {changeText(change)} <small>{percentText(percentOf(before, after))}</small>
        </span>
      )}
    </div>
  )
}

/** Each member's damage stored beside now: whose the change is. */
export function MemberTable({ members, cast }: { members: Member[]; cast: Cast }) {
  return (
    <div className="outdated-grid is-figures">
      {members.map((member) => (
        <MemberLine key={member.character ?? 'misc'} member={member} cast={cast} />
      ))}
    </div>
  )
}
