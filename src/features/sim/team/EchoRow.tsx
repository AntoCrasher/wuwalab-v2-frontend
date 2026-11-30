import { Button } from '@/ui'

type Props = { open: boolean; onToggle: () => void; onCopy: () => void; onPaste: () => void }

/**
 * v1's echo row: it opens the character's five echoes; then the stored set's Save / Load / ↺ (switched off until
 * echo sets are stored), with Copy and Paste (the echoes as text) before them only while the echoes are open, as v1.
 */
export function EchoRow({ open, onToggle, onCopy, onPaste }: Props) {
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
        {open && (
          <>
            <Button
              label="Copy"
              variant="ghost"
              size="sm"
              tooltip="Copy this character's echoes"
              onClick={onCopy}
            />
            <Button
              label="Paste"
              variant="ghost"
              size="sm"
              tooltip="Paste echoes from the clipboard"
              onClick={onPaste}
            />
          </>
        )}
        <Button label="Save" variant="ghost" size="sm" isDisabled />
        <Button label="Load" variant="ghost" size="sm" isDisabled />
        <Button label="↺" variant="ghost" size="sm" className="build-reset-btn" isDisabled />
      </span>
    </div>
  )
}
