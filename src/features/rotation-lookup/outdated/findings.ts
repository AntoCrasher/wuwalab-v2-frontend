import type { PublishState } from '@/lib/publishing'
import type { CopyCheck, LookupRow, Numbers } from '../lookupTypes'
import { teamSorters } from '../shared/teamColumns'
import type { Cast } from '../shared/cast'
import type { Sorters } from '../shared/useLookupSort'

export type CopyName = 'current' | 'published'

/** One copy as the page shows it: what is stored, what the engine gives now and how that is known. */
export type Finding = {
  copy: CopyName
  status: 'changed' | 'failed' | 'same' | 'unknown'
  stored: Numbers | null
  now: Numbers | null
  at: string | null
}

export const COPY_LABELS: Record<CopyName, string> = { current: 'Current', published: 'Published' }

/** The copies that speak for a rotation, the one that counts first: an edited one's published copy, then its current. */
const SHOWN: Record<PublishState, CopyName[]> = {
  draft: ['current'],
  published: ['published'],
  edited: ['published', 'current'],
}

/** A copy whose result neither comes from the engine running now nor was checked by it. */
const isStale = (one: CopyCheck | undefined) => one !== undefined && !one.fresh && one.check?.current !== true

function statusOf(row: LookupRow, copy: CopyName): Finding['status'] {
  const one = row.checks[copy]
  if (row.failures.some((failure) => failure.copy === copy)) {
    return 'failed'
  }
  if (one?.check?.state === 'changed') {
    return 'changed'
  }
  return isStale(one) ? 'unknown' : 'same'
}

export function findingsOf(row: LookupRow): Finding[] {
  return SHOWN[row.state].map((copy) => {
    const status = statusOf(row, copy)
    const stored = copy === 'published' ? row.publishedResult : row.result
    const check = row.checks[copy]?.check ?? null
    return {
      copy,
      status,
      stored,
      now: status === 'changed' ? (check?.after ?? null) : status === 'same' ? stored : null,
      at: check?.at ?? null,
    }
  })
}

export const isChanged = (row: LookupRow) => findingsOf(row).some((one) => one.status === 'changed')

export const isUnchecked = (row: LookupRow) => SHOWN[row.state].some((copy) => isStale(row.checks[copy]))

/** after against before in percent; null without a before */
export const percentOf = (before: number, after: number): number | null =>
  before === 0 ? null : ((after - before) / before) * 100

const damageChange = ({ stored, now }: Finding) =>
  stored === null || now === null ? null : percentOf(stored.totalDamage, now.totalDamage)

const framesChange = ({ stored, now }: Finding) =>
  stored === null || now === null ? null : now.durationFrames - stored.durationFrames

const size = (value: number | null | undefined) =>
  value === null || value === undefined ? null : Math.abs(value)

const first = (row: LookupRow) => findingsOf(row)[0]

/** The columns sort by the copy that counts; a change by its size, up or down. */
export const outdatedSorters = (cast: Cast): Sorters<LookupRow> => ({
  ...teamSorters(cast),
  stored: { first: 'desc', value: (row) => first(row)?.stored?.totalDamage ?? null },
  now: { first: 'desc', value: (row) => first(row)?.now?.totalDamage ?? null },
  change: { first: 'desc', value: (row) => size(first(row) && damageChange(first(row) as Finding)) },
  frames: { first: 'desc', value: (row) => size(first(row) && framesChange(first(row) as Finding)) },
  checked: { first: 'desc', value: (row) => first(row)?.at ?? null },
})
