import { useMemo } from 'react'
import type { EchoOptions, EchoSonata } from '@/lib/echo/echoOptions'
import type { SimEcho } from '@/lib/sim/simEchoes'
import { wornEchoes } from '@/lib/sim/wornEchoes'
import type { SimCharacter } from '@/lib/sim/simTypes'
import type { SimWeapon } from '@/lib/sim/simWeapons'
import { useJson, type Loaded } from '@/ui'

/** What the Rows and Loadout tabs name things with, by id. */
export type KitLists = {
  characters: Map<number, SimCharacter>
  weapons: Map<number, SimWeapon>
  echoes: Map<number, SimEcho>
  sonatas: Map<number, EchoSonata>
}

const byId = <One extends { id: number }>(list: One[]) => new Map(list.map((one) => [one.id, one]))

export function useKitLists(): Loaded<KitLists> {
  const characters = useJson<SimCharacter[]>('/api/engine/characters')
  const weapons = useJson<SimWeapon[]>('/api/engine/weapons')
  const echoes = useJson<SimEcho[]>('/api/engine/echoes')
  const options = useJson<EchoOptions>('/api/engine/echo-options')
  return useMemo((): Loaded<KitLists> => {
    const failed = [characters, weapons, echoes, options].find((one) => one.state === 'error')
    if (failed?.state === 'error') {
      return failed
    }
    if (
      characters.state !== 'ready' ||
      weapons.state !== 'ready' ||
      echoes.state !== 'ready' ||
      options.state !== 'ready'
    ) {
      return { state: 'loading' }
    }
    return {
      state: 'ready',
      path: 'kit-lists',
      data: {
        characters: byId(characters.data),
        weapons: byId(weapons.data),
        echoes: byId(wornEchoes(echoes.data, options.data.echoes)),
        sonatas: byId(options.data.sonatas),
      },
    }
  }, [characters, weapons, echoes, options])
}
