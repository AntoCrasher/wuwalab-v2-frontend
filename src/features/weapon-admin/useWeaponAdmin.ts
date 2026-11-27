import { useState } from 'react'
import { sendJson } from '@/lib/api'
import type { SimWeapon } from '@/lib/sim/simWeapons'
import { toastError, toastSuccess, useJson } from '@/ui'

export type WeaponSave = {
  color: string | null
  limited: boolean
  sortIndex: number | null
  passiveStats: SimWeapon['passiveStats']
}

/** Every weapon, each saved one as the save answered it, and saving one's profile (color, release order, passive stats). */
export function useWeaponAdmin() {
  const loaded = useJson<SimWeapon[]>('/api/engine/weapons')
  const [saved, setSaved] = useState<ReadonlyMap<number, SimWeapon>>(new Map())
  const weapons = loaded.state === 'ready' ? loaded.data.map((one) => saved.get(one.id) ?? one) : []
  const save = (id: number, body: WeaponSave) =>
    sendJson<SimWeapon>('PUT', `/api/admin/weapons/${id}`, body)
      .then((answer) => {
        setSaved((was) => new Map([...was, [id, answer]]))
        toastSuccess(`Saved ${answer.name}`)
      })
      .catch((failure: unknown) => toastError('Could not save the weapon', failure))
  return { loaded, weapons, save }
}
