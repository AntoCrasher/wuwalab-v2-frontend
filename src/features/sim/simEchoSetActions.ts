import { createEchoSet, updateEchoSet, type StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { toastError, toastSuccess } from '@/ui'
import type { EchoSetStore } from './useEchoSetStore'

type Input = {
  id: number
  /** the set's name and notes, from the Save dialog */
  name: string
  notes: string | null
  build: CharacterBuild
  store: EchoSetStore
  /** the build with these echoes and this tie (a load renames the rows that cast the old main echo's skills) */
  apply: (set: StoredEchoSet) => void
}

/**
 * Save on the team card (v1's Save Echo Set dialog): into the loaded set, or with none loaded as a new set; either way
 * the member is tied to it after. False when it failed (said in a notification).
 */
export async function saveEchoes({ id, name, notes, build, store, apply }: Input): Promise<boolean> {
  const slots = build.echoSet ?? [null, null, null, null, null]
  const loaded = build.echoLink === null ? undefined : store.sets.find((one) => one.id === build.echoLink?.id)
  try {
    const written = { name, notes, mainEcho: build.echo, slots }
    const saved =
      loaded === undefined ? await createEchoSet(id, written) : await updateEchoSet(loaded.id, written)
    store.put(saved)
    apply(saved)
    toastSuccess(loaded === undefined ? 'Echo set created' : 'Echo set saved')
    return true
  } catch (error) {
    toastError('Failed to save echo set', error)
    return false
  }
}

/** ↺: the tied set's current echoes again. */
export async function resetEchoes({
  build,
  store,
  apply,
}: Pick<Input, 'build' | 'store' | 'apply'>): Promise<void> {
  try {
    const set = (await store.reload()).find((one) => one.id === build.echoLink?.id)
    if (set === undefined) {
      toastError('Failed to load the echo set', 'It is no longer stored')
      return
    }
    apply(set)
  } catch (error) {
    toastError('Failed to load the echo set', error)
  }
}
