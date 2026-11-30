import { useState } from 'react'
import { sendJson } from '@/lib/api'
import { CharacterIcon, EmptyNote, GridCheck, LoadGate, toastError, Tooltip } from '@/ui'
import { useKeptJson } from '../useKeptJson'
import './echoCancels.css'

type Flag = 'dash' | 'iDash'
type EchoRow = { skill: number; label: string; dash: boolean; iDash: boolean }
type CancelEcho = { id: number; name: string; headIcon: string | null; rows: EchoRow[] }

const FLAGS: [Flag, string, string][] = [
  ['dash', 'Dash', 'Dash cancel allowed: the dash ends the transform'],
  ['iDash', 'iDash', 'Instant dash cancel allowed: the dash ends the transform at the minimum frame'],
]

type LineProps = { echo: CancelEcho; row: EchoRow; onChanged: () => void }

/** One castable row of a transform echo with its two dash flags; a click toggles and saves. */
function Line({ echo, row, onChanged }: LineProps) {
  const [busy, setBusy] = useState(false)
  const toggle = (flag: Flag, on: boolean) => {
    setBusy(true)
    sendJson('PUT', `/api/admin/echo-cancels/${echo.id}/${row.skill}`, { flag, on })
      .then(onChanged)
      .catch((failure: unknown) => toastError('Could not save the cancel', failure))
      .finally(() => setBusy(false))
  }
  return (
    <div className="cx-row">
      <div className="ecx-grid ecx-line">
        <span className="cx-name">
          <CharacterIcon icon={echo.headIcon} name={echo.name} size={22} bare />
          {row.label}
        </span>
        {FLAGS.map(([flag, label]) => (
          <span key={flag} className="cx-flag">
            <GridCheck
              label={`${label}: ${row.label}`}
              value={row[flag]}
              isDisabled={busy}
              onChange={(on) => toggle(flag, on)}
            />
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * The Cancels page's Echoes tab: every imported transform echo's castable rows (its Q, then the stages a press
 * plays), each with whether a dash or an instant dash may cut it. A summon or an own-skill echo has no row here: it
 * plays beside the character, so there is nothing to cancel.
 */
export function EchoCancelList() {
  const { loaded, data, refetch } = useKeptJson<CancelEcho[]>('/api/admin/echo-cancels')
  if (data === null) {
    return (
      <LoadGate inline loaded={loaded}>
        {() => null}
      </LoadGate>
    )
  }
  if (data.length === 0) {
    return <EmptyNote>No transform echo is imported yet.</EmptyNote>
  }
  return (
    <div className="cx-table">
      <div className="ecx-grid cx-head">
        <span className="ecx-name-head">Echo row</span>
        {FLAGS.map(([flag, label, hint]) => (
          <Tooltip key={flag} content={hint}>
            <span>{label}</span>
          </Tooltip>
        ))}
      </div>
      {data.flatMap((echo) =>
        echo.rows.map((row) => (
          <Line key={`${echo.id}-${row.skill}`} echo={echo} row={row} onChanged={refetch} />
        )),
      )}
    </div>
  )
}
