import { Button, Chip, confirmDialog } from '@/ui'
import type { RunState } from './useSim'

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

/**
 * v1's editor toolbar: history and run switches on the left, the run's status and saving on the right. Back, Hit
 * details, Loop markers and the saving buttons wait for their features (rotation storage).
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
        <Button size="sm" label="← Back" tooltip={LATER} isDisabled onClick={() => undefined} />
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
        <Chip label="Hit details" tooltip={LATER} isOn={false} isDisabled onToggle={() => undefined} />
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
        <Button size="sm" label="Discard" tooltip={LATER} isDisabled onClick={() => undefined} />
        <Button
          size="sm"
          variant="primary"
          label="Save changes"
          tooltip={LATER}
          isDisabled
          onClick={() => undefined}
        />
        <Button size="sm" label="Publish" tooltip={LATER} isDisabled onClick={() => undefined} />
      </div>
    </div>
  )
}
