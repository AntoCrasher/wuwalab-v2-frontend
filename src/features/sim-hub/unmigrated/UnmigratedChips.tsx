import type { V1List } from '@/lib/unmigrated'
import { Chip, ChipRow } from '@/ui'
import type { PortableSwitch } from './useV1Teams'
import { ofPick, type V1Pick } from './v1Picks'

const PICKS: [Exclude<V1Pick, 'all'>, string, string][] = [
  ['verified', 'Verified', 'Verified on v1: these should stay verified once ported'],
  ['changed', 'Changed on v1', 'Ported already, and published differently on v1 since: check them'],
]

type Props = { v1: V1List; pick: V1Pick; onPick: (next: V1Pick) => void; portable: PortableSwitch }

/** What to narrow v1's rotations to; pressed again: all that are left to port. */
export function UnmigratedChips({ v1, pick, onPick, portable }: Props) {
  return (
    <div className="hub-v1-chips">
      <ChipRow>
        <Chip
          label="Can be ported"
          tooltip="Only teams whose characters all work in v2's simulator"
          {...portable}
        />
        {PICKS.map(([key, label, tooltip]) => (
          <Chip
            key={key}
            label={label}
            tooltip={tooltip}
            count={ofPick(v1, key).length}
            isOn={pick === key}
            onToggle={() => onPick(pick === key ? 'all' : key)}
          />
        ))}
      </ChipRow>
    </div>
  )
}
