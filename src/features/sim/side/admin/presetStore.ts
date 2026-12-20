import { useCallback, useEffect, useState } from 'react'
import { getJson, sendJson } from '@/lib/api'
import type { SimRow } from '@/lib/sim/simTypes'
import { toastError } from '@/ui'

const PATH = '/api/account/row-presets'

/** Rows saved under a name, the account's own: `characters` are the ones its rows need on the team. */
export type RowPreset = {
  id: number
  name: string
  characters: number[]
  /** the main echo, by character id, of each member whose echo it has rows of */
  echoes: Record<string, number>
  rows: SimRow[]
  missing: number
}

/** what a new preset is read from: the team and builds as a save sends them, and the rows picked */
export type PresetSource = { team: (number | null)[]; builds: Record<string, unknown>; rows: SimRow[] }

const failed = (what: string) => (error: unknown) => toastError(what, error)

/** The account's presets (null while they load), with save and delete. */
export function useRowPresets() {
  const [presets, setPresets] = useState<RowPreset[] | null>(null)
  const load = useCallback(
    () => getJson<RowPreset[]>(PATH).then(setPresets).catch(failed('Could not load the presets')),
    [],
  )
  useEffect(() => {
    void load()
  }, [load])
  const save = (name: string, sim: PresetSource) =>
    sendJson<RowPreset>('POST', PATH, { name, sim })
      .then(load)
      .then(() => true)
      .catch((error: unknown) => {
        failed('Could not save the preset')(error)
        return false
      })
  const remove = (id: number) =>
    sendJson('DELETE', `${PATH}/${id}`).then(load).catch(failed('Could not delete the preset'))
  const rename = (id: number, name: string) =>
    sendJson('PATCH', `${PATH}/${id}`, { name }).then(load).catch(failed('Could not rename the preset'))
  const overwrite = (id: number, sim: PresetSource) =>
    sendJson('PUT', `${PATH}/${id}`, { sim }).then(load).catch(failed('Could not overwrite the preset'))
  return { presets, save, rename, overwrite, remove }
}
