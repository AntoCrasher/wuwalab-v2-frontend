import { getJson, sendJson } from '@/lib/api'
import type { HubRotation } from './simHubFormat'

/** The viewer's rotations, or for moderators everyone's. */
export const listPath = (all: boolean): string => (all ? '/api/rotations/all' : '/api/rotations')

export const fetchRotations = (all: boolean): Promise<HubRotation[]> => getJson<HubRotation[]>(listPath(all))

export const copyRotation = (id: number): Promise<HubRotation> =>
  sendJson<HubRotation>('POST', `/api/rotations/${id}/copy`)

/** Into its owner's deleted rotations. */
export const deleteRotation = (id: number): Promise<unknown> => sendJson('DELETE', `/api/rotations/${id}`)

/** The type and extra info alone: nothing is recalculated. */
export const renameRotation = (
  id: number,
  details: { type: string | null; extraInfo: string | null },
): Promise<HubRotation> => sendJson<HubRotation>('PATCH', `/api/rotations/${id}`, details)
