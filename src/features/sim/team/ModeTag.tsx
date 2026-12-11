import type { SimMode } from '@/lib/sim/simTypes'
import { Tooltip } from '@/ui'
import './modeTag.css'

type Props = { modes: SimMode[]; mode: number; onMode: (mode: number) => void }

/** v1's Resonance Mode tag on the card's top edge: the mode's short name; a click switches to the other mode. */
export function ModeTag({ modes, mode, onMode }: Props) {
  const current = modes.find((one) => one.index === mode) ?? modes[0]
  const other = modes.find((one) => one.index !== current?.index)
  if (current === undefined || other === undefined) {
    return null
  }
  return (
    <Tooltip content="Switch resonance mode">
      <button
        type="button"
        className="team-mode-tag"
        aria-label={`${current.name}: switch to ${other.short}`}
        onClick={() => onMode(other.index)}
      >
        {current.short}
        <span className="team-mode-tag-cycle" aria-hidden="true">
          ⇄
        </span>
      </button>
    </Tooltip>
  )
}
