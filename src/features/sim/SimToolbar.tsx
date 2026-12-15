import { Button, Chip, confirmDialog, useUrlFlag } from '@/ui'
import type { PositionStore } from '@/lib/sim/runProgress'
import { PublishButton } from './PublishButton'
import { RunStatus } from './RunStatus'
import { canSave } from './save/useEditorGuards'
import type { SavedRotation } from './save/useSavedRotation'
import type { RunState } from './useRun'
import { LOOP_MARKERS_FLAG } from './viewFlags'

type Props = {
  result: RunState
  position: PositionStore
  canUndo: boolean
  canRedo: boolean
  hasRows: boolean
  avgCrit: boolean
  onAvgCrit: () => void
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  onImport: () => void
  onRecalculate: () => void
  rotation: SavedRotation
}

function saveHint({ dirty, contentsDirty, loaded }: SavedRotation): string {
  if (!dirty) {
    return 'No unsaved changes'
  }
  return contentsDirty || !loaded ? 'Save the rotation' : 'Save the details, nothing is recalculated'
}

/** Discard (back to what was last saved) and Save changes, with why saving is not possible or failed. */
function SaveButtons({ rotation }: { rotation: SavedRotation }) {
  const why = rotation.error ?? saveHint(rotation)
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

/** Shows the loop markers: the rows between them are the loop. */
function LoopChip() {
  const [on, setOn] = useUrlFlag(LOOP_MARKERS_FLAG)
  const tip = on ? 'Hide the loop markers' : 'Show the loop markers: drag them around the loop'
  return <Chip label="Loop markers" tooltip={tip} isOn={on} onToggle={() => setOn(!on)} />
}

/**
 * v1's editor toolbar: history and run switches on the left, the run's status and saving on the right.
 */
export function SimToolbar(props: Props) {
  const { result, canUndo, canRedo, hasRows, avgCrit, onAvgCrit, onUndo, onRedo, onClear, onRecalculate } =
    props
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
        <Button
          size="sm"
          label="Import run"
          tooltip="Load a combat tracker run file as the rotation"
          onClick={props.onImport}
        />
        <Chip
          label="Avg. crit"
          tooltip={avgCrit ? 'Damage: each hit averaged by Crit Rate' : 'Damage: every hit crits'}
          isOn={avgCrit}
          onToggle={onAvgCrit}
        />
        <LoopChip />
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
        <RunStatus result={result} position={props.position} />
        <SaveButtons rotation={props.rotation} />
        <PublishButton rotation={props.rotation} />
      </div>
    </div>
  )
}
