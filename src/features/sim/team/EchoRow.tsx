import { Button } from '@/ui'

type SetProps = {
  /** the stored set the echoes are tied to; none: their own */
  loaded: string | null
  /** how many stored sets the character has (Load's count) */
  count: number
  /** Load's list is open */
  loading: boolean
  onSave: () => void
  onLoad: () => void
  /** none: tied to no set, nothing to take again */
  onReset: (() => void) | null
}

type Props = SetProps & { open: boolean; onToggle: () => void; onCopy: () => void; onPaste: () => void }

/** Save (into the tied set, or as a new one), Load (N) (the character's sets; never off: its dialog also generates a set), ↺ (the tied set's current echoes). */
function SetActions({ loaded, count, loading, onSave, onLoad, onReset }: SetProps) {
  return (
    <>
      <Button
        label="Save"
        variant="ghost"
        size="sm"
        tooltip={loaded === null ? 'Save these echoes as a new echo set' : `Save these echoes into ${loaded}`}
        onClick={onSave}
      />
      <Button
        label={`Load (${count})`}
        variant="ghost"
        size="sm"
        tooltip="Load one of this character's echo sets, or generate one"
        aria-expanded={loading}
        onClick={onLoad}
      />
      <Button
        label="↺"
        variant="ghost"
        size="sm"
        className="build-reset-btn"
        tooltip="Take the loaded echo set's current echoes again"
        isDisabled={onReset === null}
        onClick={() => onReset?.()}
      />
    </>
  )
}

/**
 * v1's echo row: it opens the character's five echoes and names the stored set they are tied to; then the set's
 * buttons, with Copy and Paste (the echoes as text) before them only while the echoes are open, as v1.
 */
export function EchoRow({ open, onToggle, onCopy, onPaste, ...set }: Props) {
  return (
    <div className={open ? 'team-slot-echo-toggle is-open' : 'team-slot-echo-toggle'}>
      <button type="button" className="team-slot-echo-btn" aria-expanded={open} onClick={onToggle}>
        <span>Echo</span>
        <span className="echo-chevron" aria-hidden="true">
          ▾
        </span>
        <span className="echo-loaded-name">{set.loaded ?? 'None'}</span>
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
        <SetActions {...set} />
      </span>
    </div>
  )
}
