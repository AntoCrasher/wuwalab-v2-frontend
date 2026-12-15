import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyNote, useVerdicts } from '@/ui'
import type { Cast } from '../shared/cast'
import { LookupTable } from '../shared/LookupTable'
import { useLookupSort } from '../shared/useLookupSort'
import { useVerificationFilters } from './useVerificationFilters'
import { VerificationBar } from './VerificationBar'
import { verificationColumns } from './verificationColumns'
import { defaultSort, verificationSorters } from './verificationSort'
import { TABS, type VerificationRow, type VerificationTab } from './verificationTypes'

type Props = { tab: VerificationTab; rows: VerificationRow[]; cast: Cast; reload: () => void }

/** One tab's list: searched, sorted, judged from its rows; a row opens the rotation's verification page. */
export function VerificationList({ tab, rows, cast, reload }: Props) {
  const navigate = useNavigate()
  const filters = useVerificationFilters(rows, cast)
  const sorters = useMemo(() => verificationSorters(cast, tab), [cast, tab])
  const { sorted, ...sort } = useLookupSort(filters.shown, sorters, defaultSort(tab))
  const verdicts = useVerdicts(reload)
  // the list's address rides along, so the page's way back returns to it
  const open = (id: number) =>
    void navigate(`/moderator/verification/${id}`, { state: { list: window.location.search } })
  return (
    <div className="lookup-tab">
      <VerificationBar
        filters={filters}
        shown={sorted}
        canVerifyAll={tab === 'reverify'}
        onChanged={reload}
      />
      {rows.length === 0 ? (
        <EmptyNote>{TABS.find((one) => one.key === tab)?.empty}</EmptyNote>
      ) : (
        <LookupTable
          rows={sorted}
          columns={verificationColumns({ tab, cast, verdicts, onOpen: open })}
          sort={sort}
          onOpen={open}
        />
      )}
      {verdicts.dialog}
    </div>
  )
}
