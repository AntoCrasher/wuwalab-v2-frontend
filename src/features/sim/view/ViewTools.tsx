import { Chip, TextInput } from '@/ui'
import type { Member } from '../simTeam'
import type { MixSwitch } from './useMix'
import { useViewTools } from './useViewTools'

/** Whose echoes are being loaded: "Chisa → High". */
const switching = ({ shown, wanted }: MixSwitch, team: Member[]) =>
  team
    .flatMap(({ label }, at) =>
      shown[at] === wanted[at] ? [] : [`${label} → ${wanted[at] === '1' ? 'High' : 'Avg'}`],
    )
    .join(', ')

/** v1's tools at the far end of the cards' row, over the rail: the loading line, the search, the frame columns. */
export function ViewTools({ team, mix }: { team: Member[]; mix: MixSwitch }) {
  const { query, setQuery, frames, setFrames } = useViewTools()
  return (
    <div className="rot-view-tools">
      {mix.loading && (
        <span className="rot-view-status" role="status">
          <span className="rot-view-spinner" aria-hidden="true" />
          Loading echoes · {switching(mix, team)}
          <span className="rot-view-status-note"> - rows, buffs and hit details follow</span>
        </span>
      )}
      <span className="rot-view-search">
        <TextInput
          label="Filter the action table"
          isLabelHidden
          size="sm"
          placeholder="Find an ability…"
          value={query}
          hasClear
          onChange={setQuery}
        />
      </span>
      <Chip
        label="Toggle Frames"
        tooltip="Show or hide the SwapF and CancelF columns"
        isOn={frames}
        onToggle={() => setFrames(!frames)}
      />
    </div>
  )
}
