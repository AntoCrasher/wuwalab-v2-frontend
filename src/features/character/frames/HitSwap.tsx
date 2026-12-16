import { useState } from 'react'
import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'
import { Switch } from '@/ui'
import type { HitSwitch } from './frameColumns'

type Props = { ability: AbilityFrames; hit: FrameHit; onSwitch: HitSwitch }

/** A hit row's Swap after switch (admin only): on, a swap with no typed frame waits for it, and no other hit does. */
export function HitSwap({ ability, hit, onSwitch }: Props) {
  const [busy, setBusy] = useState(false)
  const isOn = hit.swapAfter === true
  const flip = (next: boolean) => {
    setBusy(true)
    void onSwitch(ability, hit, next).finally(() => setBusy(false))
  }
  return (
    <td className="fd-left">
      <Switch
        label={`Hit at ${hit.at}: swap after`}
        isLabelHidden
        value={isOn}
        isDisabled={busy || hit.touch === null || hit.touch === undefined || (hit.lands === false && !isOn)}
        onChange={flip}
      />
    </td>
  )
}
