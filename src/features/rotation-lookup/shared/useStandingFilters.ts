import { useMemo } from 'react'
import type { PublishState } from '@/lib/publishing'
import { useUrlFlag, useUrlParam } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { useUrlSet } from './useUrlSet'

/** '1': the verified ones, '0': the rest */
export type VerifiedPick = '' | '1' | '0'

const isVerified = (row: LookupRow) => row.verification.state === 'verified'
const isFailed = (row: LookupRow) => row.failures.length > 0

/** The filters on how a rotation stands (?state, ?verified, ?failed), with the count of each among the rows. */
export function useStandingFilters(rows: LookupRow[]) {
  const states = useUrlSet('state')
  const [verified, setVerified] = useUrlParam<VerifiedPick>('verified', '', ['', '1', '0'])
  const [failedOnly, setFailedOnly] = useUrlFlag('failed')
  const shown = useMemo(
    () =>
      rows.filter(
        (row) =>
          (states.picked.size === 0 || states.picked.has(row.state)) &&
          (verified === '' || isVerified(row) === (verified === '1')) &&
          (!failedOnly || isFailed(row)),
      ),
    [rows, states.picked, verified, failedOnly],
  )
  const verifiedCount = rows.filter(isVerified).length
  return {
    shown,
    states,
    stateCount: (state: PublishState) => rows.filter((row) => row.state === state).length,
    verified,
    toggleVerified: (pick: VerifiedPick) => setVerified(pick === verified ? '' : pick),
    verifiedCounts: { '1': verifiedCount, '0': rows.length - verifiedCount },
    failedOnly,
    setFailedOnly,
    failedCount: rows.filter(isFailed).length,
  }
}
