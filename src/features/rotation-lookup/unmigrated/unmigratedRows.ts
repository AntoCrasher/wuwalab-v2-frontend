import type { V1Rotation } from '@/lib/unmigrated'
import { searchText, type Cast } from '../shared/cast'
import { teamSorters } from '../shared/teamColumns'
import type { ListedRow } from '../lookupTypes'
import type { Sorters } from '../shared/useLookupSort'

/** A v1 rotation as the lookup's tables read one. */
export type UnmigratedRow = ListedRow & Pick<V1Rotation, 'numbers' | 'verified' | 'publishedAt' | 'updatedAt'>

export const rowOf = (rotation: V1Rotation): UnmigratedRow => ({
  ...rotation,
  characters: rotation.characters.filter((id) => id !== null),
  state: 'published',
  owner: rotation.owner ?? null,
})

export type VerifiedPick = '' | '1' | '0'

export function pickRows(rows: UnmigratedRow[], cast: Cast, query: string, verified: VerifiedPick) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  return rows.filter((row) => {
    const text = searchText(row, cast)
    return (
      (verified === '' || row.verified === (verified === '1')) && terms.every((term) => text.includes(term))
    )
  })
}

export const unmigratedSorters = (cast: Cast): Sorters<UnmigratedRow> => ({
  ...teamSorters(cast),
  dps: { first: 'desc', value: (row) => row.numbers?.dps ?? null },
  damage: { first: 'desc', value: (row) => row.numbers?.totalDamage ?? null },
  frames: { first: 'desc', value: (row) => row.numbers?.durationFrames ?? null },
  published: { first: 'desc', value: (row) => row.publishedAt },
  updated: { first: 'desc', value: (row) => row.updatedAt },
})
