import type { SimCharacter } from '@/lib/simTypes'
import { CharacterIcon, SegmentedControl, SegmentedControlItem } from '@/ui'

type Props = {
  characters: SimCharacter[]
  character: string
  onCharacter: (id: string) => void
}

/** The character the rotation is for; the run's settings are in the side panel. */
export function RunBar({ characters, character, onCharacter }: Props) {
  return (
    <div className="sim-team-row">
      <SegmentedControl label="Character" size="sm" value={character} onChange={onCharacter}>
        {characters.map((one) => (
          <SegmentedControlItem
            key={one.id}
            value={String(one.id)}
            label={one.label}
            icon={<CharacterIcon icon={one.icon} name={one.label} size={18} />}
          />
        ))}
      </SegmentedControl>
    </div>
  )
}
