import { useState } from 'react'
import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'
import { Switch } from '@/ui'
import type { HitSwitch } from './frameColumns'
import { frames } from './frameFormat'

type Props = { ability: AbilityFrames; hit: FrameHit; onSwitch: HitSwitch }

/** A hit row's JCC switch (admin only) and its window's length; disabled when its hitlag gives no window. */
export function HitJcc({ ability, hit, onSwitch }: Props) {
  const [busy, setBusy] = useState(false)
  const jcc = hit.lands === false ? null : (hit.jcc ?? null)
  const flip = (next: boolean) => {
    setBusy(true)
    void onSwitch(ability, hit, next).finally(() => setBusy(false))
  }
  return (
    <td className="fd-left fd-jcc">
      <span className="fd-jcc-cell">
        <Switch
          label={`Hit at ${hit.at}: JCC`}
          isLabelHidden
          value={jcc?.on === true}
          isDisabled={busy || jcc === null || hit.touch === null || hit.touch === undefined}
          onChange={flip}
        />
        {jcc !== null && <span className={jcc.on ? undefined : 'fd-dim'}>{frames(jcc.frames)}</span>}
      </span>
    </td>
  )
}
