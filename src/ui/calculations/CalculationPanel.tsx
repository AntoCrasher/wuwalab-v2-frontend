import { Button } from '@astryxdesign/core/Button'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import type { ReactNode } from 'react'
import { etaText, type CalculationBatch, type CalculationKind } from '@/lib/calculations'
import { Link } from '../Link'
import { CalculationProblems } from './CalculationProblems'
import { CalculationSpeed } from './CalculationSpeed'
import { CalculationTally } from './CalculationTally'
import type { Calculations } from './useCalculations'
import './calculations.css'

const TITLES: Record<CalculationKind, [string, string]> = {
  recalculate: ['Recalculating', 'Recalculated'],
  publish: ['Publishing', 'Published'],
  check: ['Checking', 'Checked'],
}

const linkTo = (id: number): ReactNode => <Link href={`/sim/${id}`}>#{id}</Link>

function Running({ batch, nameOf }: { batch: CalculationBatch; nameOf: (id: number) => ReactNode }) {
  const now = batch.items.filter((item) => item.state === 'running')
  if (now.length === 0) {
    return null
  }
  return (
    <div className="calc-running">
      <span className="calc-pulse" />
      {now.map((item) => (
        <span key={item.rotationId}>{nameOf(item.rotationId)}</span>
      ))}
    </div>
  )
}

type Props = {
  batch: CalculationBatch
  calculations: Calculations
  nameOf: (id: number) => ReactNode
  /** rotations whose failed copies the page shows itself */
  listed: ReadonlySet<number>
}

function Actions({ batch, calculations: { start, stop, close } }: Omit<Props, 'nameOf' | 'listed'>) {
  if (batch.finishedAt === null) {
    return (
      <Button
        variant="destructive"
        size="sm"
        label="Stop"
        isDisabled={batch.stopped}
        onClick={() => stop(batch.id)}
      />
    )
  }
  const warned = batch.items.filter((item) => item.state === 'warned').map((item) => item.rotationId)
  const accept = () => {
    close(batch.id)
    void start('publish', warned, true)
  }
  return (
    <>
      {warned.length > 0 && (
        <Button variant="primary" size="sm" label={`Publish anyway (${warned.length})`} onClick={accept} />
      )}
      <Button variant="ghost" size="sm" label="Close" onClick={() => close(batch.id)} />
    </>
  )
}

/** A batch's progress, then its outcome: how far, the time left, Stop, what runs now, and what went wrong. */
function CalculationPanel({ batch, calculations, nameOf, listed }: Props) {
  const open = batch.finishedAt === null
  return (
    <section className="calc-panel" aria-label="Calculation">
      <div className="calc-head">
        <span className="calc-title">{TITLES[batch.kind][open ? 0 : 1]}</span>
        {open && (
          <span className="calc-bar">
            <ProgressBar value={batch.done} max={Math.max(batch.total, 1)} label="Done" isLabelHidden />
          </span>
        )}
        <span className="calc-count">
          {batch.done} / {batch.total}
          {open && ` · ${batch.stopped ? 'Stopping' : etaText(batch.etaSeconds)}`}
        </span>
        <CalculationTally items={batch.items} />
        <span className="calc-actions">
          <Actions batch={batch} calculations={calculations} />
        </span>
      </div>
      {open && !calculations.service && (
        <p className="calc-note">The calculation service is not running: this waits until it is started.</p>
      )}
      <Running batch={batch} nameOf={nameOf} />
      <CalculationSpeed batch={batch} nameOf={nameOf} />
      <CalculationProblems
        items={batch.items.filter((item) => item.state !== 'failed' || !listed.has(item.rotationId))}
        nameOf={nameOf}
      />
    </section>
  )
}

const NONE_LISTED: ReadonlySet<number> = new Set()

/** Every calculation of the page; `nameOf`: how the page names a rotation, its id alone when left out. */
export function CalculationPanels({
  calculations,
  nameOf = linkTo,
  listed = NONE_LISTED,
}: {
  calculations: Calculations
  nameOf?: (id: number) => ReactNode
  listed?: ReadonlySet<number>
}) {
  return calculations.batches.map((batch) => (
    <CalculationPanel
      key={batch.id}
      batch={batch}
      calculations={calculations}
      nameOf={nameOf}
      listed={listed}
    />
  ))
}
