import { AdminBack, AdminPage, CalculationPanels, LoadGate, PageHeader, useCalculations, useJson } from '@/ui'
import { CalculationSetting } from './CalculationSetting'
import { SITE_SETTINGS, type SiteSettings } from './siteSettingsApi'
import './siteSettings.css'

const nothing = () => undefined

/** v1's Site settings page: the switches that control the site itself, and the calculation running now. */
export function SiteSettingsPage() {
  const settings = useJson<SiteSettings>(SITE_SETTINGS)
  const calculations = useCalculations(nothing)
  return (
    <AdminPage>
      <div className="ss-page">
        <AdminBack />
        <PageHeader kicker="Admin" title="Site Settings">
          Switches that control the site itself.
        </PageHeader>
        <LoadGate loaded={settings}>
          {(loaded) => (
            <div className="ss-list">
              <CalculationSetting initial={loaded} />
            </div>
          )}
        </LoadGate>
        <CalculationPanels calculations={calculations} />
      </div>
    </AdminPage>
  )
}
