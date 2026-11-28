import type { CSSProperties } from 'react'
import { HubThumb } from './HubThumb'
import type { HubCharacter } from './simHubFormat'

export function HubTeamHeader({ team }: { team: HubCharacter[] }) {
  return (
    <div className="hubr-grp">
      <span className="hubr-grp-ports">
        {team.map((character) => (
          <HubThumb key={character.id} character={character} className="hubr-gport" />
        ))}
      </span>
      <span className="hubr-grp-name">
        {team.map((character, index) => (
          <span key={character.id}>
            {index > 0 && <span className="hubr-grp-sep"> · </span>}
            <span
              className="char-name-glow"
              style={{ '--char-color': character.color, '--char-color-2': character.color } as CSSProperties}
            >
              {character.name}
            </span>
          </span>
        ))}
        {team.length === 0 && 'No team'}
      </span>
    </div>
  )
}
