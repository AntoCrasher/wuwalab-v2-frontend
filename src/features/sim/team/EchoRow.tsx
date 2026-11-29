import { Button } from '@/ui'

type Props = { open: boolean; onToggle: () => void }

/**
 * v1's echo row: it opens the character's five echoes; then the set loaded on it and its save / load / reset (echo
 * sets are not modeled yet).
 */
export function EchoRow({ open, onToggle }: Props) {
  return (
    <div className={open ? 'team-slot-echo-toggle is-open' : 'team-slot-echo-toggle'}>
      <button type="button" className="team-slot-echo-btn" aria-expanded={open} onClick={onToggle}>
        <span>Echo</span>
        <span className="echo-chevron" aria-hidden="true">
          ▾
        </span>
        <span className="echo-loaded-name">None</span>
      </button>
      <span className="echo-slot-actions">
        <Button label="Save" variant="ghost" size="sm" isDisabled />
        <Button label="Load" variant="ghost" size="sm" isDisabled />
        <Button label="↺" variant="ghost" size="sm" className="build-reset-btn" isDisabled />
      </span>
    </div>
  )
}
