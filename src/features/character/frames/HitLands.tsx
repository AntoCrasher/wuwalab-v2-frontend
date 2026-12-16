import { useState } from 'react'
import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'
import { Switch } from '@/ui'
import type { HitSwitch } from './frameColumns'

type Props = { ability: AbilityFrames; hit: FrameHit; onSwitch: HitSwitch }

/** A hit row's Lands switch (admin only): off, the sim takes it for a miss; the frames reload once it is played again. */
export function HitLands({ ability, hit, onSwitch }: Props) {
  const [busy, setBusy] = useState(false)
  const lands = hit.lands !== false
  const flip = (next: boolean) => {
    setBusy(true)
    void onSwitch(ability, hit, next).finally(() => setBusy(false))
  }
  if (hit.noDamage === true) {
    return <td className="fd-left fd-lands fd-dim">—</td>
  }
  return (
    <td className="fd-left fd-lands">
      <Switch
        label={`Hit at ${hit.at}: lands`}
        isLabelHidden
        value={lands}
        isDisabled={busy || hit.touch === null || hit.touch === undefined}
        onChange={flip}
      />
    </td>
  )
}
