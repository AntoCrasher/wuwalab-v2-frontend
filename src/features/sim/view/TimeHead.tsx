import { Tooltip } from '@/ui'
import { TIME_MODES, type TimeMode } from './useTimeMode'

/** v1's Time head: pressed, it goes to the next display; the lit dot says which of the three is on. */
export function TimeHead({ mode, onNext }: { mode: TimeMode; onNext: () => void }) {
  return (
    <Tooltip content="Time: elapsed, seconds left, or a countdown clock. Click to switch.">
      <button type="button" className="rot-view-time" onClick={onNext}>
        Time
        <span className="rot-view-dots" aria-hidden="true">
          {TIME_MODES.map((one) => (
            <i key={one} className={one === mode ? 'is-on' : undefined} />
          ))}
        </span>
      </button>
    </Tooltip>
  )
}
