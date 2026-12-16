import { sendJson } from '@/lib/api'
import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'
import type { HitSwitches } from './frameColumns'

/** A hit row's switches, saved under its ability's address (`base`); the frames reload once it is played again. */
export function hitSwitchesOf(base: (ability: AbilityFrames) => string, reload: () => unknown): HitSwitches {
  const put = (ability: AbilityFrames, hit: FrameHit, path: string, value: Record<string, boolean>) =>
    sendJson('PUT', `${base(ability)}/${path}`, { bullet: hit.bullet, touch: hit.touch, ...value }).then(
      reload,
    )
  return {
    lands: (ability, hit, lands) => put(ability, hit, 'hits', { lands }),
    jcc: (ability, hit, on) => put(ability, hit, 'jcc', { on }),
    swap: (ability, hit, on) => put(ability, hit, 'swap-hit', { on }),
  }
}
