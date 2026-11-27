import type { FrameChange } from '@/lib/frameTypes'
import { useBuffNames } from '@/ui'
import type { FrameView } from './frameColumns'
import { frames, units } from './frameFormat'
import { Raw } from './FrameHits'

type CellProps = { change: FrameChange; resource: string; tone: string; max?: number | undefined }

/**
 * The change's cell in a resource column: its amount, `→ value` in the set color where it sets the resource; a forte
 * gauge's held to its max, as the game clamps it (Phoebe's 1506200105 adds 10000 to a 60 gauge).
 */
function Cell({ change, resource, tone, max }: CellProps) {
  if (change.resource !== resource) {
    return <span className="fd-dim">0</span>
  }
  const amount = max !== undefined && max > 0 ? Math.max(-max, Math.min(max, change.amount)) : change.amount
  return change.set ? (
    <span className="fd-set">{`→ ${units(amount)}`}</span>
  ) : (
    <Raw value={amount} tone={tone} />
  )
}

/** One change: its frame (it commits there), the buff and its source, then a cell per resource column. */
function NotifyLine({ change, view }: { change: FrameChange; view: FrameView }) {
  const names = useBuffNames()
  const named = change.buff === null ? undefined : names[String(change.buff)]
  return (
    <tr>
      <td>{frames(change.at)}</td>
      <td>{frames(change.at)}</td>
      <td className="fd-left fd-event">
        {change.buff === null
          ? 'Concerto cleared'
          : named === undefined
            ? `Buff ${change.buff}`
            : `${named.name} (${change.buff})`}
      </td>
      <td className="fd-left fd-fill">{change.source ?? <span className="fd-dim">—</span>}</td>
      <td>
        <Cell change={change} resource="concerto" tone="fd-concerto" />
      </td>
      <td>
        <Cell change={change} resource="energy" tone="fd-energy" />
      </td>
      <td>
        <Cell change={change} resource="offTune" tone="fd-offtune" />
      </td>
      {view.toughness && (
        <td>
          <Cell change={change} resource="toughness" tone="fd-toughness" />
        </td>
      )}
      {view.slots.map((slot) => (
        <td key={slot}>
          <Cell change={change} resource={`forte${slot}`} tone="fd-forte" max={view.maxes[slot - 1]} />
        </td>
      ))}
    </tr>
  )
}

/**
 * v1's event table, as Notifies: each resource change outside the hits, at its frame (a cut before it loses it, so it commits
 * there), the buff behind it and where that came from, then the hit table's resource columns (no character buff gives
 * Off-Tune or Toughness yet: Denia's 1211701106 / 1211701116 would, a share of the enemy's max).
 */
export function FrameNotifies({ changes, view }: { changes: FrameChange[]; view: FrameView }) {
  return (
    <table className="fd-hits">
      <thead>
        <tr>
          <th>Frame</th>
          <th>Commit</th>
          <th className="fd-left">Notify</th>
          <th className="fd-left fd-fill">Source</th>
          <th>Concerto</th>
          <th>Energy</th>
          <th>Off-Tune</th>
          {view.toughness && <th>Toughness</th>}
          {view.slots.map((slot) => (
            <th key={slot}>F{slot}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {changes.map((change, index) => (
          <NotifyLine key={index} change={change} view={view} />
        ))}
      </tbody>
    </table>
  )
}
