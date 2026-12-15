import { CharacterThumb } from '@/ui'
import type { LookupMember } from '../lookupTypes'
import { characterOf, type Cast } from '../shared/cast'
import type { KitLists } from '../useKitLists'
import { echoName, modeName, sonataName, weaponName } from './loadoutNames'

type Props = {
  member: LookupMember | undefined
  cast: Cast
  lists: KitLists
  /** it meets the conditions */
  hit: boolean
}

const None = ({ text }: { text: string }) => <span className="lookup-card-line wl-dim">{text}</span>

/** v1's member card: sequence and mode, weapon and rank, the main echo and how many rows cast it, the sonatas. */
export function MemberCard({ member, cast, lists, hit }: Props) {
  if (member === undefined) {
    return <span className="wl-dim">—</span>
  }
  const character = characterOf(cast, member.character)
  const mode = modeName(lists, member.character, member.mode)
  return (
    <span className={hit ? 'lookup-card is-hit' : 'lookup-card'}>
      <span className="lookup-card-head">
        <CharacterThumb character={character} className="lookup-card-thumb" />
        <span className="lookup-card-name" style={{ color: character.color }}>
          {character.railName}
        </span>
        <span className="lookup-tag">S{member.sequence}</span>
        {mode !== null && <span className="lookup-tag">{mode}</span>}
      </span>
      {member.weapon === null ? (
        <None text="No weapon" />
      ) : (
        <span className="lookup-card-line">
          {weaponName(lists, member.weapon.id)}{' '}
          <span className="lookup-tag">R{member.weapon.refinement}</span>
        </span>
      )}
      {member.echo === null ? (
        <None text="No main echo" />
      ) : (
        <span className="lookup-card-line">
          {echoName(lists, member.echo)}{' '}
          <span className={member.echoCasts === 0 ? 'lookup-tag is-zero' : 'lookup-tag'}>
            ×{member.echoCasts}
          </span>
        </span>
      )}
      {member.sonatas.length === 0 ? (
        <None text="No echoes" />
      ) : (
        <span className="lookup-card-line">
          {member.sonatas.map((one) => (
            <span key={one.id} className="lookup-sonata">
              {sonataName(lists, one.id)} <span className="lookup-tag">{one.count}</span>
            </span>
          ))}
        </span>
      )}
    </span>
  )
}
