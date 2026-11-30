import { getJson, sendJson } from '@/lib/api'
import { SLOTS, type EchoSet, type EchoSlot } from './echoSet'

/** A stored echo set (`/api/echo-sets`): five echoes for one character; `version` changes with its echoes. */
export type StoredEchoSet = {
  id: number
  character: number
  name: string
  notes: string | null
  mainEcho: number | null
  slots: EchoSet
  sortIndex: number
  version: string
  updatedAt: string
}

/** A rotation with a member tied to a set, and whether its copy is the set's current one. */
export type SetRotation = {
  id: number
  type: string | null
  extraInfo: string | null
  characters: number[]
  current: boolean
}

type Written = { name: string; notes?: string | null; mainEcho: number | null; slots: EchoSet }

/** the server keeps what it was sent; the editor works on five slots of five substats */
function normal(set: StoredEchoSet): StoredEchoSet {
  const slot = (one: EchoSlot | null | undefined): EchoSlot | null =>
    one === null || one === undefined
      ? null
      : { ...one, substats: Array.from({ length: SLOTS }, (_, index) => one.substats[index] ?? null) }
  return { ...set, slots: Array.from({ length: SLOTS }, (_, index) => slot(set.slots[index])) }
}

export const fetchEchoSets = async (): Promise<StoredEchoSet[]> =>
  (await getJson<StoredEchoSet[]>('/api/echo-sets')).map(normal)

export const createEchoSet = async (character: number, set: Written): Promise<StoredEchoSet> =>
  normal(await sendJson<StoredEchoSet>('POST', '/api/echo-sets', { character, ...set }))

export const updateEchoSet = async (id: number, set: Written): Promise<StoredEchoSet> =>
  normal(await sendJson<StoredEchoSet>('PUT', `/api/echo-sets/${id}`, set))

export const deleteEchoSet = (id: number): Promise<unknown> => sendJson('DELETE', `/api/echo-sets/${id}`)

export const fetchSetRotations = (id: number): Promise<SetRotation[]> =>
  getJson<SetRotation[]>(`/api/echo-sets/${id}/rotations`)

/** the cost layout as a tag, as v1 shows it: 43311 */
export function costTag(slots: EchoSet): string {
  return slots.map((slot) => (slot === null ? '' : String(slot.cost))).join('') || '—'
}
