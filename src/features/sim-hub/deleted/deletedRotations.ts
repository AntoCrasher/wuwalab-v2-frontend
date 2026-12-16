import { sendJson } from '@/lib/api'
import type { HubRotation } from '../simHubFormat'

/** A deleted rotation as `/api/rotations/deleted` lists it: its hub row, and how long it can still be restored. */
export type DeletedRotation = HubRotation & {
  deletedAt: string
  /** 0: it goes today */
  daysLeft: number
}

/** The signed-in account's own, the latest deleted first; an admin's has the system rotations too. */
export const DELETED_PATH = '/api/rotations/deleted'

export const restoreRotation = (id: number): Promise<HubRotation> =>
  sendJson<HubRotation>('POST', `/api/rotations/${id}/restore`)

export const deletePermanently = (id: number): Promise<unknown> =>
  sendJson('DELETE', `/api/rotations/${id}/permanent`)

export function daysLeftText(days: number): string {
  if (days <= 0) {
    return 'goes today'
  }
  return days === 1 ? '1 day left' : `${days} days left`
}

const SOON = 3

/** v1's colors: orange for the last days, red on the last one. */
export const daysLeftClass = (days: number): string =>
  `hubr-purge-note${days <= 0 ? ' is-last' : days <= SOON ? ' is-soon' : ''}`
