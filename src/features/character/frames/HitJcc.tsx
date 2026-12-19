import { useState } from 'react'
import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'
import { Switch, Tooltip } from '@/ui'
import type { HitSwitch } from './frameColumns'
import { frames } from './frameFormat'

const WHY = { hitstop: 'a different hitstop', timing: 'a different hit timing', missing: 'no bullet row' }

type Props = { ability: AbilityFrames; hit: FrameHit; onSwitch: HitSwitch }

/** A hit row's JCC switch (admin only), its window's length and the other-branch hits it covers; disabled without a window. */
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
        {(jcc?.covers ?? []).length > 0 && (
          <Tooltip
            content={`This switch also covers ${jcc!.covers!.join(', ')}: the same hit on the move's other branch`}
          >
            <span className="fd-jcc-twin">+{jcc!.covers!.length}</span>
          </Tooltip>
        )}
        {(jcc?.notCovered ?? []).map((one) => (
          <Tooltip
            key={one.bullet}
            content={`Not covered: ${one.bullet} on the other branch has ${WHY[one.why]}`}
          >
            <span className="fd-jcc-twin is-off">!</span>
          </Tooltip>
        ))}
      </span>
    </td>
  )
}
