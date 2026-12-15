import { CancelTag } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { characterOf, type Cast } from '../shared/cast'
import { LookGroup } from '../shared/DialogParts'
import { RotationDialog } from '../shared/RotationDialog'
import { groupHits, sameRows, type Hit, type HitStep, type LookupMatch } from './rowSearch'

const WIDTH = 760

const isWrong = (step: HitStep) => step.missing

function StepLine({ step, at, cast }: { step: HitStep; at: number | null; cast: Cast }) {
  const character = characterOf(cast, step.character)
  return (
    <span className="lookup-hit-line">
      {at !== null && <span className="wl-mono-dim">{at + 1}</span>}
      <b style={{ color: character.color }}>{character.railName}</b>
      <span>{step.name}</span>
      {step.variant !== null && <CancelTag type={step.variant} />}
      {step.cancel !== null && <CancelTag type={step.cancel} />}
      {step.cancelFrame !== null && <span className="wl-mono-dim">{step.cancelFrame}f</span>}
      {step.missing && <span className="lookup-hit-wrong">Missing ability</span>}
    </span>
  )
}

function Hits({ label, hits, cast }: { label: string | null; hits: Hit[]; cast: Cast }) {
  return (
    <>
      {label !== null && <span className="lookup-rows-label">{label}</span>}
      <ul className="lookup-hits">
        {groupHits(hits).map(({ rows, hit }) => (
          <li key={hit.row} className={hit.steps.some(isWrong) ? 'lookup-hit is-wrong' : 'lookup-hit'}>
            <span className="lookup-hit-rows">
              {rows.length === 1 ? `Row ${hit.row}` : `×${rows.length} · Rows ${rows.join(', ')}`}
            </span>
            {hit.steps.map((step, at) => (
              <StepLine key={at} step={step} at={hit.steps.length > 1 ? at : null} cast={cast} />
            ))}
          </li>
        ))}
      </ul>
    </>
  )
}

type Props = { row: LookupRow; match: LookupMatch; cast: Cast; onClose: () => void }

/** Every match of a rotation in full; its copies apart when they matched on other rows. */
export function MatchDialog({ row, match: { current, published }, cast, onClose }: Props) {
  const apart = published !== null && !sameRows(current, published)
  return (
    <RotationDialog row={row} cast={cast} onClose={onClose} width={WIDTH}>
      <div className="lookup-hit-groups">
        {current.length > 0 && <Hits label={apart ? 'Current' : null} hits={current} cast={cast} />}
        {apart && published.length > 0 && <Hits label="Published" hits={published} cast={cast} />}
      </div>
      <LookGroup row={row} />
    </RotationDialog>
  )
}
