import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getVerificationLists } from '@/lib/verification'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { Tab, TabList, toastError } from '@/ui'
import { useCast } from '../shared/useCast'
import { VerificationList } from './VerificationList'
import { TABS, type VerificationLists, type VerificationTab } from './verificationTypes'

/** The tab (?tab); another tab keeps the search and drops the order and the calcers, which are its own list's. */
function useTab(): [VerificationTab, (tab: VerificationTab) => void] {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((one) => one.key === params.get('tab'))?.key ?? 'queue'
  const query = params.get('q') ?? ''
  const pick = (next: VerificationTab) =>
    setParams(
      { ...(next === 'queue' ? {} : { tab: next }), ...(query === '' ? {} : { q: query }) },
      { replace: true },
    )
  return [tab, pick]
}

type Props = { initial: VerificationLists; roster: RosterCharacter[] }

/** v1's RotationVerification: Queue, Re-verify, Edited, Verified and Declined with their counts. */
export function VerificationBoard({ initial, roster }: Props) {
  const [tab, setTab] = useTab()
  const cast = useCast(roster)
  const [lists, setLists] = useState(initial)
  const reload = () => {
    getVerificationLists<VerificationLists>().then(setLists, (failed: unknown) =>
      toastError('Could not load the lists again', failed),
    )
  }
  return (
    <>
      <TabList value={tab} onChange={(next) => setTab(next as VerificationTab)} hasDivider>
        {TABS.map(({ key, label }) => (
          <Tab
            key={key}
            value={key}
            label={label}
            endContent={<span className="wl-chip-n">{lists[key].length}</span>}
          />
        ))}
      </TabList>
      <VerificationList key={tab} tab={tab} rows={lists[tab]} cast={cast} reload={reload} />
    </>
  )
}
