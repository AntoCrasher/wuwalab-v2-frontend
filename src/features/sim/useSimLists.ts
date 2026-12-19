import { useMemo } from 'react'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { wornEchoes } from '@/lib/sim/wornEchoes'
import type { SimWeapon } from '@/lib/sim/simWeapons'
import { useJson, type Loaded } from '@/ui'

/** What the team cards pick from: every weapon, every echo a build can wear, the echo editor's choices. */
export type Lists = { weapons: SimWeapon[]; echoes: SimEcho[]; echoOptions: EchoOptions }

/**
 * The team cards' lists, loaded with the characters, all at once: the weapon picker and the echo editor have their
 * lists before the first click. Ready when all three are, an error as soon as one fails.
 */
export function useSimLists(): Loaded<Lists> {
  const weapons = useJson<SimWeapon[]>('/api/engine/weapons')
  const echoes = useJson<SimEcho[]>('/api/engine/echoes')
  const echoOptions = useJson<EchoOptions>('/api/engine/echo-options')
  return useMemo((): Loaded<Lists> => {
    const failed = [weapons, echoes, echoOptions].find((one) => one.state === 'error')
    if (failed?.state === 'error') {
      return failed
    }
    if (weapons.state !== 'ready' || echoes.state !== 'ready' || echoOptions.state !== 'ready') {
      return { state: 'loading' }
    }
    return {
      state: 'ready',
      path: 'sim-lists',
      data: {
        weapons: weapons.data,
        echoes: wornEchoes(echoes.data, echoOptions.data.echoes),
        echoOptions: echoOptions.data,
      },
    }
  }, [weapons, echoes, echoOptions])
}
