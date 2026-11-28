import { getJson, sendJson } from '@/lib/api'
import type { HubRotation } from './simHubFormat'

export const fetchRotations = (): Promise<HubRotation[]> => getJson<HubRotation[]>('/api/rotations')

export const copyRotation = (id: number): Promise<HubRotation> =>
  sendJson<HubRotation>('POST', `/api/rotations/${id}/copy`)

export const deleteRotation = (id: number): Promise<unknown> => sendJson('DELETE', `/api/rotations/${id}`)

/** The type and extra info alone: nothing is recalculated. */
export async function renameRotation(
  id: number,
  details: { type: string | null; extraInfo: string | null },
): Promise<HubRotation> {
  const path = `/api/rotations/${id}`
  const response = await fetch(path, {
    method: 'PATCH',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
  })
  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const error =
      typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
        ? body.error
        : `${path} answered ${response.status}`
    throw new Error(error)
  }
  return body as HubRotation
}
