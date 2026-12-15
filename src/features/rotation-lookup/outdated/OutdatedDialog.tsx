import { LoadGate, useJson } from '@/ui'
import { checkPath } from '../lookupApi'
import type { LookupRow } from '../lookupTypes'
import { ActionButton } from '../rotations/ActionButton'
import type { RotationActions } from '../rotations/useRotationActions'
import type { Cast } from '../shared/cast'
import { DialogGroup, LookGroup } from '../shared/DialogParts'
import { RotationDialog } from '../shared/RotationDialog'
import { stampText } from './changeFormat'
import { ChangedRows } from './ChangedRows'
import type { CheckDetail, RotationCheck } from './checkDetail'
import { FigureTable } from './FigureTable'
import { COPY_LABELS, findingsOf, type Finding } from './findings'
import { MemberTable } from './MemberTable'

const WIDTH = 720
const WIDTH_BOTH = 1360

const NOTES: Record<Finding['status'], string> = {
  changed: 'The result changed',
  failed: 'It no longer calculates: its stored result stays',
  same: 'The stored result is what the engine gives now',
  unknown: 'Not checked with this engine yet',
}

type CopyProps = { finding: Finding; detail: CheckDetail | undefined; cast: Cast; titled: boolean }

/** A copy's check in full: its figures, whose damage changed, and at which rows. */
function CopyPanel({ finding, detail, cast, titled }: CopyProps) {
  return (
    <section className="outdated-copy">
      <span className="outdated-copy-head">
        {titled && <b>{COPY_LABELS[finding.copy]}</b>}
        <span className="wl-dim">
          {NOTES[finding.status]}
          {finding.at !== null && ` · checked ${stampText(finding.at)}`}
        </span>
      </span>
      {finding.status === 'changed' && detail !== undefined && (
        <>
          <FigureTable detail={detail} />
          <MemberTable members={detail.members} cast={cast} />
          <ChangedRows detail={detail} cast={cast} />
        </>
      )}
    </section>
  )
}

/** The copies' checks, read again whenever a new one is made (its key). */
function CopyPanels({ row, cast }: { row: LookupRow; cast: Cast }) {
  const loaded = useJson<RotationCheck>(checkPath(row.id))
  const findings = findingsOf(row)
  return (
    <LoadGate loaded={loaded}>
      {({ copies }) => (
        <div className="outdated-copies">
          {findings.map((finding) => (
            <CopyPanel
              key={finding.copy}
              finding={finding}
              detail={copies[finding.copy]}
              cast={cast}
              titled={findings.length > 1}
            />
          ))}
        </div>
      )}
    </LoadGate>
  )
}

type Props = { row: LookupRow; cast: Cast; actions: RotationActions; onClose: () => void }

/** What changed in a rotation since its result was stored; an edited one's published and current copy side by side. */
export function OutdatedDialog({ row, cast, actions, onClose }: Props) {
  const findings = findingsOf(row)
  const both = findings.filter((one) => one.status === 'changed').length > 1
  return (
    <RotationDialog row={row} cast={cast} onClose={onClose} width={both ? WIDTH_BOTH : WIDTH}>
      <CopyPanels key={findings.map((one) => `${one.status}${one.at}`).join()} row={row} cast={cast} />
      <LookGroup row={row} />
      <DialogGroup label="Engine">
        <ActionButton kind="check" row={row} actions={actions} />
        <ActionButton kind="recalculate" row={row} actions={actions} />
      </DialogGroup>
    </RotationDialog>
  )
}
