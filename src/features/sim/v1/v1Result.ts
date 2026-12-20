import type { SimResult } from '@/lib/sim/simTypes'
import type { V1Part } from '@/lib/unmigrated'

const ROUND = 7200

/** v1's damage type keys as v2's damage type ids (the `damage_type` term) */
export const TYPES: Record<string, number> = {
  basic_attack: 0,
  heavy_attack: 1,
  resonance_liberation: 2,
  intro: 3,
  resonance_skill: 4,
  echo_skill: 5,
  utility: 6,
  outro: 7,
  coordinated_attack: 8,
  heal_shield: 9,
  negative_status: 10,
  tune_break: 11,
  tune_rupture: 12,
  tune_hack: 14,
}

/** v1's status keys as v2's status ids (the `damage_subtype` term) */
export const STATUSES: Record<string, number> = {
  aero_erosion: 1001,
  electro_flare: 1002,
  glacio_chafe: 1003,
  fusion_burst: 1004,
  spectro_frazzle: 1005,
  havoc_bane: 1006,
  glacio_bite: 1007,
}

export const NEGATIVE_STATUS = 10
const typesOf = (types: Record<string, number>) =>
  Object.entries(types).flatMap(([key, damage]) =>
    TYPES[key] === undefined ? [] : [{ type: TYPES[key], damage, crit: damage }],
  )

/** v1's stored figures as the run's result: each member's column, then Misc with every status under one type. */
export function resultOf(part: V1Part | undefined, dps: number | null): SimResult {
  const frames = part?.frames ?? ROUND
  const total = part?.damage ?? 0
  const share = (damage: number) => (total > 0 ? damage / total : 0)
  const columns = part?.columns ?? []
  const misc = columns.find((column) => column.characterId === null)
  const statuses = Object.entries(misc?.types ?? {})
    .filter(([key]) => STATUSES[key] !== undefined)
    .reduce((sum, [, damage]) => sum + damage, 0)
  return {
    durationFrames: frames,
    overtimeFrames: part?.overtimeFrames ?? 0,
    complete: true,
    realFrames: frames,
    totalDamage: total,
    noCrit: total,
    crit: total,
    dps: dps ?? (frames > 0 ? (total / frames) * 60 : 0),
    members: columns.flatMap((column) =>
      column.characterId === null
        ? []
        : [
            {
              character: column.characterId,
              damage: column.total,
              crit: column.total,
              share: share(column.total),
              fieldFrames: column.frames ?? 0,
              types: typesOf(column.types),
            },
          ],
    ),
    misc:
      misc === undefined
        ? null
        : {
            damage: misc.total,
            crit: misc.total,
            share: share(misc.total),
            types: [
              ...typesOf(misc.types),
              ...(statuses > 0 ? [{ type: NEGATIVE_STATUS, damage: statuses, crit: statuses }] : []),
            ],
          },
  }
}
