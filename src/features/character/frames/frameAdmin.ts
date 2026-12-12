import { sendJson } from '@/lib/api'
import type { AbilityFrames, AbilityPage } from '@/lib/frameTypes'

/** The table in /admin/abilities: the character, every ability (setup choices, reordering), reload after a change. */
export type FrameAdmin = { characterId: number; abilities: AbilityFrames[]; onChanged: () => void }

const base = (admin: FrameAdmin) => `/api/admin/ability-page/${admin.characterId}`

/** Saves the ability's page settings, or one variant's when `variant` is given. */
export function savePage(
  admin: FrameAdmin,
  abilityId: number,
  page: Partial<AbilityPage>,
  variant?: string,
): Promise<unknown> {
  return sendJson('PUT', `${base(admin)}/${abilityId}`, variant === undefined ? page : { ...page, variant })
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
  // a variant is its ability's row again: the order names each ability once
  const ids = [...new Set(admin.abilities.map((one) => one.abilityId))]
  const listed = neighbors.filter((one) => one.variant === undefined)
  const at = listed.findIndex((one) => one.abilityId === abilityId)
  const other = listed[at + step]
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
