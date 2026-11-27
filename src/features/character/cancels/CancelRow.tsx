import { useState } from 'react'
import { sendJson } from '@/lib/api'
import type { AbilityFrames, CancelFlags } from '@/lib/frameTypes'
import { GridCheck, toastError } from '@/ui'
import { CancelDetail } from './CancelDetail'
import { CANCEL_FLAGS } from './cancelFlags'
import { totalFramesOf } from '../frames/frameColumns'
import { frames } from '../frames/frameFormat'

type Props = { characterId: number; ability: AbilityFrames; onChanged: () => void }

/** The flags on the row's line: a click toggles and saves, and never opens the row. */
function Flags({ characterId, ability, onChanged }: Props) {
  const [busy, setBusy] = useState(false)
  function toggle(flag: keyof CancelFlags, on: boolean) {
    setBusy(true)
    sendJson('PUT', `/api/admin/cancels/${characterId}/${ability.abilityId}`, { [flag]: on })
      .then(onChanged)
      .catch((failure: unknown) => toastError('Could not save the cancel', failure))
      .finally(() => setBusy(false))
  }
  return CANCEL_FLAGS.map(([flag, label]) => (
    <span key={flag} className="cx-flag" onClick={(event) => event.stopPropagation()}>
      <GridCheck
        label={`${label}: ${ability.name}`}
        value={ability.cancels?.[flag] ?? false}
        isDisabled={busy}
        onChange={(on) => toggle(flag, on)}
      />
    </span>
  ))
}

/** One ability: its name, total frames, earliest cancel, base priority and cancel flags on one line; the line opens its cancel data and track. */
export function CancelRow({ characterId, ability, onChanged }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <div className={open ? 'cx-row is-open' : 'cx-row'}>
      <div className="cx-grid cx-line" onClick={() => setOpen((was) => !was)}>
        <span className="cx-name">
          <span className="fd-chevron">▸</span>
          {ability.name}
        </span>
        <span className="cx-num cx-total">{frames(totalFramesOf(ability))}</span>
        <span className="cx-num">
          {ability.summary === undefined ? '—' : frames(ability.summary.cancel ?? 0)}
        </span>
        <span className="cx-priority">{ability.startPriority}</span>
        <Flags characterId={characterId} ability={ability} onChanged={onChanged} />
      </div>
      {open && <CancelDetail ability={ability} />}
    </div>
  )
}
