import type { CSSProperties } from 'react'
import { findTerm } from '@/lib/terms'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { CharacterIcon, ClickableCard, GenderBadge, useTerms } from '@/ui'
import { groupsOf, roverBody } from './echoSetsFormat'

type Props = { roster: RosterCharacter[]; counts: Map<number, number>; onPick: (id: number) => void }

/** v1's Echo Sets grid: every character by roster group, each with its group's size and its own count of sets. */
export function CharacterGrid({ roster, counts, onPick }: Props) {
  const { lists } = useTerms()
  const colorOf = (one: RosterCharacter) =>
    one.color ?? findTerm(lists, 'element', one.element)?.color ?? 'var(--accent)'
  return (
    <>
      {groupsOf(roster).map((group) => (
        <section key={group.key} className="eset-section">
          <div className="eset-section-hdr">
            {group.label}
            <span className="eset-section-count">{group.characters.length}</span>
          </div>
          <div className={group.key === 'rovers' ? 'eset-grid is-rovers' : 'eset-grid'}>
            {group.characters.map((one) => (
              <ClickableCard
                key={one.id}
                label={`${one.name}: ${counts.get(one.id) ?? 0} sets`}
                className={[
                  'eset-card',
                  (counts.get(one.id) ?? 0) === 0 ? 'is-empty' : '',
                  one.implemented ? '' : 'is-unimplemented',
                ].join(' ')}
                style={{ '--cc': colorOf(one) } as CSSProperties}
                padding={3}
                isDisabled={!one.implemented}
                onClick={() => onPick(one.id)}
              >
                <CharacterIcon icon={one.headIcon} name={one.name} size={40} bare />
                <span className="eset-card-name">{one.name}</span>
                {roverBody(one) !== null && <GenderBadge bodyType={roverBody(one) ?? ''} />}
                <span className="eset-card-count">{counts.get(one.id) ?? '—'}</span>
              </ClickableCard>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
