import { costTag, createEchoSet, updateEchoSet, type StoredEchoSet } from '@/lib/echo/echoSetApi'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import { toastError, toastSuccess } from '@/ui'
import type { EchoSetStore } from './useEchoSetStore'

type Input = {
  id: number
  name: string
  build: CharacterBuild
  store: EchoSetStore
  /** the build with these echoes and this tie (a load renames the rows that cast the old main echo's skills) */
  apply: (set: StoredEchoSet) => void
}

/**
 * Save on the team card (v1's echo panel): into the loaded set, or with none loaded as a new set named after the
 * character and its cost layout; either way the member is tied to it after.
 */
export async function saveEchoes({ id, name, build, store, apply }: Input): Promise<void> {
  const slots = build.echoSet ?? [null, null, null, null, null]
  const loaded = build.echoLink === null ? undefined : store.sets.find((one) => one.id === build.echoLink?.id)
  try {
    const saved =
      loaded === undefined
        ? await createEchoSet(id, { name: `${name} ${costTag(slots)}`, mainEcho: build.echo, slots })
        : await updateEchoSet(loaded.id, {
            name: loaded.name,
            notes: loaded.notes,
            mainEcho: build.echo,
            slots,
          })
    store.put(saved)
    apply(saved)
    toastSuccess(loaded === undefined ? 'Echo set created' : 'Echo set saved')
  } catch (error) {
    toastError('Failed to save echo set', error)
  }
}

/** ↺: the tied set's current echoes again. */
export async function resetEchoes({ build, store, apply }: Omit<Input, 'id' | 'name'>): Promise<void> {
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
