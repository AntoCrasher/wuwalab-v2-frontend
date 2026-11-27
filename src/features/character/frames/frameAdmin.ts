import { sendJson } from '@/lib/api'
import type { AbilityFrames, AbilityPage } from '@/lib/frameTypes'

/** The table in /admin/abilities: the character, every ability (setup choices, reordering), reload after a change. */
export type FrameAdmin = { characterId: number; abilities: AbilityFrames[]; onChanged: () => void }

const base = (admin: FrameAdmin) => `/api/admin/ability-page/${admin.characterId}`

export function savePage(admin: FrameAdmin, abilityId: number, page: Partial<AbilityPage>): Promise<unknown> {
  return sendJson('PUT', `${base(admin)}/${abilityId}`, page)
}

export function resimulateAbility(admin: FrameAdmin, abilityId: number): Promise<unknown> {
  return sendJson('POST', `${base(admin)}/${abilityId}/resimulate`, {})
}

/**
 * The page order with `abilityId` moved one place among `neighbors` (its section as listed): it swaps with the one
 * before or after it there; the rest keep their places.
 */
export function moved(
  admin: FrameAdmin,
  neighbors: AbilityFrames[],
  abilityId: number,
  step: -1 | 1,
): number[] | null {
  const ids = admin.abilities.map((one) => one.abilityId)
  const at = neighbors.findIndex((one) => one.abilityId === abilityId)
  const other = neighbors[at + step]
  if (at < 0 || other === undefined) {
    return null
  }
  const a = ids.indexOf(abilityId)
  const b = ids.indexOf(other.abilityId)
  ;[ids[a], ids[b]] = [ids[b] ?? abilityId, ids[a] ?? other.abilityId]
  return ids
}

export function saveOrder(admin: FrameAdmin, ids: number[]): Promise<unknown> {
  return sendJson('PUT', `${base(admin)}/order`, { abilities: ids })
}
