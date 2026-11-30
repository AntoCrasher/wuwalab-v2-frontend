import { useCallback, useEffect, useState } from 'react'
import type { EchoSet } from '@/lib/echo/echoSet'
import {
  createEchoSet,
  deleteEchoSet,
  fetchEchoSets,
  updateEchoSet,
  type StoredEchoSet,
} from '@/lib/echo/echoSetApi'
import { toastError, toastSuccess } from '@/ui'

/** A set as the page edits it: what is stored, and the edits not saved yet. */
export type Draft = { name: string; notes: string; mainEcho: number | null; slots: EchoSet }

const draftOf = (set: StoredEchoSet): Draft => ({
  name: set.name,
  notes: set.notes ?? '',
  mainEcho: set.mainEcho,
  slots: set.slots,
})

/**
 * The Echo Sets page's sets (the system ones: no users yet) and their unsaved edits, by set id; each action says what
 * it did, in v1's words.
 */
export function useEchoSets() {
  const [sets, setSets] = useState<StoredEchoSet[] | null>(null)
  const [drafts, setDrafts] = useState<Record<number, Draft>>({})
  useEffect(() => {
    fetchEchoSets()
      .then(setSets)
      .catch((error: unknown) => {
        setSets([])
        toastError('Failed to load the echo sets', error)
      })
  }, [])
  const keep = useCallback((set: StoredEchoSet) => {
    setSets((all) => [...(all ?? []).filter((one) => one.id !== set.id), set])
    setDrafts(({ [set.id]: _saved, ...rest }) => rest)
  }, [])
  const edit = (id: number, draft: Draft) => setDrafts((all) => ({ ...all, [id]: draft }))
  const draft = (set: StoredEchoSet): Draft => drafts[set.id] ?? draftOf(set)
  const save = async (set: StoredEchoSet) => {
    const { name, notes, mainEcho, slots } = draft(set)
    try {
      keep(await updateEchoSet(set.id, { name, notes: notes === '' ? null : notes, mainEcho, slots }))
      toastSuccess('Echo set saved')
    } catch (error) {
      toastError('Failed to save echo set', error)
    }
  }
  const create = async (character: number, name: string, slots: EchoSet, mainEcho: number | null) => {
    try {
      const created = await createEchoSet(character, { name, mainEcho, slots })
      keep(created)
      toastSuccess('Echo set created')
      return created
    } catch (error) {
      toastError('Failed to save echo set', error)
      return null
    }
  }
  const remove = async (set: StoredEchoSet) => {
    try {
      await deleteEchoSet(set.id)
      setSets((all) => (all ?? []).filter((one) => one.id !== set.id))
      toastSuccess('Echo set deleted')
    } catch (error) {
      toastError('Failed to delete the echo set', error)
    }
  }
  return { sets, draft, edit, dirty: (id: number) => id in drafts, save, create, remove }
}

export type EchoSetsState = ReturnType<typeof useEchoSets>
