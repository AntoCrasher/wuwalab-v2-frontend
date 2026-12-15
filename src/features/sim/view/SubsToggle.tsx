import { SegmentedControl, SegmentedControlItem, Tooltip } from '@/ui'
import type { MixSwitch } from './useMix'

/** v1's AVG | HIGH switch of one member, on its card's echo row: the half being loaded pulses until it is here. */
export function SubsToggle({ member, mix }: { member: number; mix: MixSwitch }) {
  if (!mix.available) {
    return null
  }
  const shown = mix.shown[member] === '1' ? 'high' : 'avg'
  const wanted = mix.wanted[member] === '1' ? 'high' : 'avg'
  return (
    <span className={shown === wanted ? 'rot-view-subs' : `rot-view-subs is-pending-${wanted}`}>
      <Tooltip content="This character on their average (ChemX32) or high (CN) substats">
        <span>
          <SegmentedControl
            label="Substats"
            size="sm"
            value={shown}
            isDisabled={mix.loading}
            onChange={(next) => next !== shown && mix.set(member, next === 'high')}
          >
            <SegmentedControlItem value="avg" label="Avg" />
            <SegmentedControlItem value="high" label="High" />
          </SegmentedControl>
        </span>
      </Tooltip>
    </span>
  )
}
