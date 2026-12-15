import type { CSSProperties } from 'react'
import type { SiteCharacter } from '@/lib/siteCharacter'
import { CharacterThumb } from '@/ui'

export function HubTeamHeader({ team }: { team: SiteCharacter[] }) {
  return (
    <div className="hubr-grp">
      <span className="hubr-grp-ports">
        {team.map((character) => (
          <CharacterThumb key={character.id} character={character} className="hubr-gport" />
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
