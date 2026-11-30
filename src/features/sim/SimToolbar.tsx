import { Button, Chip, confirmDialog, useUrlFlag } from '@/ui'
import { HIT_DETAILS_FLAG } from './hits/HitDetailsProvider'
import { canSave } from './save/useEditorGuards'
import type { SavedRotation } from './save/useSavedRotation'
import type { RunState } from './useRun'

type Props = {
  result: RunState
  canUndo: boolean
  canRedo: boolean
  hasRows: boolean
  avgCrit: boolean
  onAvgCrit: () => void
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  onRecalculate: () => void
  rotation: SavedRotation
}

/** Waits for a later feature: shown as in v1, not usable yet. */
const LATER = 'Not available yet'

/** v1's status: how long the run took for the page, and the server's part of it; while one runs, the page's caps "Running…". */
function RunStatus({ result }: { result: RunState }) {
  if (result.state === 'running') {
    return <span className="sim-run-status sim-status">Running…</span>
  }
  if (result.state !== 'done') {
    return null
  }
  const calc = result.timeline.calcMs
  return (
    <span className="sim-run-status">
      {`${(result.totalMs / 1000).toFixed(2)}s`}
      {calc !== undefined && <span className="sim-run-calc">{` · ${calc}ms calc`}</span>}
    </span>
  )
}

/** Discard (back to what was last saved) and Save changes, with why saving is not possible or failed. */
function SaveButtons({ rotation }: { rotation: SavedRotation }) {
  const why = rotation.error ?? (rotation.dirty ? 'Save the rotation' : 'No unsaved changes')
  return (
    <>
      {rotation.error !== null && <span className="sim-run-status sim-save-error">{rotation.error}</span>}
      <Button
        size="sm"
        label="Discard"
        tooltip="Back to the saved rotation"
        isDisabled={rotation.discard === null || !rotation.dirty || rotation.saving}
        onClick={() => rotation.discard?.()}
      />
      <Button
        size="sm"
        variant="primary"
        label={rotation.saving ? 'Saving…' : 'Save changes'}
        tooltip={`${why} (Ctrl+S)`}
        isDisabled={!canSave(rotation)}
        onClick={rotation.save}
      />
    </>
  )
}

/**
 * v1's editor toolbar: history and run switches on the left, the run's status and saving on the right. Loop markers
 * and Publish wait for their features.
 */
export function SimToolbar(props: Props) {
  const { result, canUndo, canRedo, hasRows, avgCrit, onAvgCrit, onUndo, onRedo, onClear, onRecalculate } =
    props
  const [details, setDetails] = useUrlFlag(HIT_DETAILS_FLAG)
  const clear = () => {
    void confirmDialog({ title: 'Clear every row?', confirmLabel: 'Clear all', danger: true }).then(
      (yes) => yes && onClear(),
    )
  }
  return (
    <div className="sim-toolbar">
      <div className="sim-toolbar-left">
        <Button size="sm" label="← Back" tooltip="Back to the rotations" onClick={props.rotation.back} />
        <span className="sim-toolbar-sep" />
        <Button size="sm" label="↩ Undo" tooltip="Undo (Ctrl+Z)" isDisabled={!canUndo} onClick={onUndo} />
        <Button size="sm" label="↪ Redo" tooltip="Redo (Ctrl+Y)" isDisabled={!canRedo} onClick={onRedo} />
        <Button size="sm" variant="destructive" label="Clear all" isDisabled={!hasRows} onClick={clear} />
        <Chip
          label="Avg. crit"
          tooltip={avgCrit ? 'Damage: each hit averaged by Crit Rate' : 'Damage: every hit crits'}
          isOn={avgCrit}
          onToggle={onAvgCrit}
        />
        <Chip
          label="Hit details"
          tooltip="Hover a DMG cell for a hit's breakdown: scroll through its hits, click to pin"
          isOn={details}
          onToggle={() => setDetails(!details)}
        />
        <Chip label="Loop markers" tooltip={LATER} isOn={false} isDisabled onToggle={() => undefined} />
        <span className="sim-toolbar-sep" />
        <Button
          size="sm"
          label="Recalculate"
          tooltip="Run the rotation again"
          isDisabled={!hasRows}
          onClick={onRecalculate}
        />
      </div>
      <div className="sim-toolbar-right">
        <RunStatus result={result} />
        <SaveButtons rotation={props.rotation} />
        <Button size="sm" label="Publish" tooltip={LATER} isDisabled onClick={() => undefined} />
      </div>
    </div>
  )
}
