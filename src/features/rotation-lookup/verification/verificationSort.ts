import type { Cast } from '../shared/cast'
import { teamSorters } from '../shared/teamColumns'
import type { Sorters } from '../shared/useLookupSort'
import { dateOf, type VerificationRow, type VerificationTab } from './verificationTypes'

/** A queue reads oldest request first, the other lists newest first. */
const firstOf = (tab: VerificationTab) => (tab === 'queue' || tab === 'reverify' ? 'asc' : 'desc')

export const defaultSort = (tab: VerificationTab) => `date.${firstOf(tab)}`

export const verificationSorters = (cast: Cast, tab: VerificationTab): Sorters<VerificationRow> => ({
  ...teamSorters(cast),
  dps: { first: 'desc', value: (row) => row.publishedResult?.dps ?? null },
  damage: { first: 'desc', value: (row) => row.publishedResult?.totalDamage ?? null },
  date: { first: firstOf(tab), value: (row) => dateOf(tab, row) },
})
