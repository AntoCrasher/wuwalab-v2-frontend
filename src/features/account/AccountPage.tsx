import type { RosterCharacter } from '@/lib/rosterTypes'
import { LoadGate, Tab, TabList, useJson, useSession, useUrlParam } from '@/ui'
import { CreditList } from './CreditList'
import { SettingsCard } from './SettingsCard'
import { useCredits } from './useCredits'
import './account.css'

type AccountTab = 'settings' | 'credits'

/** v1's account page (AccountClient): the settings card, and the rotations that credit you (`?tab=credits`). Its privacy, banner and tagline are not in v2 yet. */
export function AccountPage() {
  const { user } = useSession()
  const [tab, setTab] = useUrlParam<AccountTab>('tab', 'settings', ['settings', 'credits'])
  const credits = useCredits()
  const roster = useJson<RosterCharacter[]>('/api/characters')
  if (user === null) {
    throw new Error('The account page without an account')
  }
  return (
    <div className="container account-page">
      <div className="account-tabs">
        <TabList value={tab} onChange={(next) => setTab(next as AccountTab)} size="lg">
          <Tab value="settings" label="Settings" />
          <Tab
            value="credits"
            label="Credits"
            endContent={
              credits.pending > 0 ? <span className="wl-chip-n">{credits.pending}</span> : undefined
            }
          />
        </TabList>
      </div>
      {tab === 'settings' ? (
        <SettingsCard user={user} />
      ) : (
        <LoadGate loaded={roster}>{(list) => <CreditList credits={credits} roster={list} />}</LoadGate>
      )}
    </div>
  )
}
