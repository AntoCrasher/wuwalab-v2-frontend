import type { CSSProperties } from 'react'
import type { SimWeapon } from '@/lib/sim/simWeapons'
import type { SiteCharacter } from '@/lib/siteCharacter'
import type { V1Member } from '@/lib/unmigrated'
import { CharacterIcon, CharacterThumb, useJson } from '@/ui'
import '../team/team.css'

type CardProps = { member: V1Member; character: SiteCharacter | undefined; icon: string | null }

/** The editor's team card with what v1 kept: the character, its sequence, its weapon and rank. */
function Card({ member, character, icon }: CardProps) {
  const { characterId, sequence, weapon } = member
  return (
    <div className="team-slot-wrap">
      <div className="team-slot" style={{ '--char-color': character?.color } as CSSProperties}>
        <div className="team-slot-top">
          <div className="team-char-main">
            {character !== undefined && <CharacterThumb character={character} className="team-portrait" />}
            <div className="team-char-info">
              <div className="team-char-row">
                <span className="team-char-btn">
                  <span className="team-char-btn-name">{character?.railName ?? `#${characterId}`}</span>
                </span>
                <span className="team-seq-chip">S{sequence}</span>
              </div>
              {weapon !== null && (
                <div className="team-weapon-row">
                  <span className="team-weapon-btn">
                    <span className="team-weapon-icon">
                      <CharacterIcon icon={icon} name={weapon.name} size={18} bare />
                    </span>
                    <span className="team-weapon-name-text">{weapon.name}</span>
                  </span>
                  <span className="team-ref-chip">R{weapon.refinement}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

type Props = { team: V1Member[]; byId: Map<number, SiteCharacter> }

export function V1Team({ team, byId }: Props) {
  const weapons = useJson<SimWeapon[]>('/api/engine/weapons')
  const iconOf = (id: number | undefined): string | null =>
    weapons.state === 'ready' ? (weapons.data.find((one) => one.id === id)?.icon ?? null) : null
  return (
    <div className="team-picker-wrap rot-view-team">
      {team.map((member) => (
        <Card
          key={member.characterId}
          member={member}
          character={byId.get(member.characterId)}
          icon={iconOf(member.weapon?.id)}
        />
      ))}
    </div>
  )
}
