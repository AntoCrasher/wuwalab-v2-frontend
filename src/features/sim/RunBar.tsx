import type { SimCharacter } from '@/lib/simTypes'
import { NumberInput, SegmentedControl, SegmentedControlItem } from '@/ui'

type Props = {
  characters: SimCharacter[]
  character: string
  fps: number
  onCharacter: (id: string) => void
  onFps: (fps: number) => void
}

export function RunBar({ characters, character, fps, onCharacter, onFps }: Props) {
  return (
    <div className="sim-team-row">
      <SegmentedControl label="Character" size="sm" value={character} onChange={onCharacter}>
        {characters.map((one) => (
          <SegmentedControlItem key={one.id} value={String(one.id)} label={one.label} />
        ))}
      </SegmentedControl>
      <span className="sim-fps">
        <span className="sim-fps-label">Engine fps</span>
        <NumberInput
          label="Engine frames per second"
          isLabelHidden
          size="sm"
          width={72}
          value={fps}
          min={1}
          max={1000}
          onChange={(next) => {
            if (next !== null) {
              onFps(next)
            }
          }}
        />
      </span>
    </div>
  )
}
