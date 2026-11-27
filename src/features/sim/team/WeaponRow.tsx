import type { RefObject } from 'react'
import type { WeaponChoice } from '@/lib/sim/simBuild'
import type { SimWeapon } from '@/lib/sim/simWeapons'
import { CharacterIcon } from '@/ui'

type Props = {
  weapon: SimWeapon | null
  choice: WeaponChoice
  picking: boolean
  onPicking: () => void
  ranking: boolean
  onRanking: () => void
  rankRef: RefObject<HTMLButtonElement | null>
}

/** The card's weapon line: its icon and name (opens the weapon picker), then its rank chip (opens R1-R5). */
export function WeaponRow({ weapon, choice, picking, onPicking, ranking, onRanking, rankRef }: Props) {
  return (
    <div className="team-weapon-row">
      <button
        type="button"
        className="team-weapon-btn"
        aria-haspopup="listbox"
        aria-expanded={picking}
        onClick={onPicking}
      >
        {weapon !== null && (
          <span className="team-weapon-icon">
            <CharacterIcon icon={weapon.icon} name={weapon.name} size={18} bare />
          </span>
        )}
        <span className={weapon === null ? 'team-weapon-name-text is-placeholder' : 'team-weapon-name-text'}>
          {weapon?.name ?? 'Weapon…'}
        </span>
      </button>
      {weapon !== null && (
        <button
          ref={rankRef}
          type="button"
          className="team-ref-chip"
          aria-haspopup="listbox"
          aria-expanded={ranking}
          onClick={onRanking}
        >
          R{choice.rank}
        </button>
      )}
    </div>
  )
}
