import { Switch, useUrlFlag } from '@/ui'
import { PLAIN_ROWS_FLAG } from '../viewFlags'
import { SettingRow } from './SettingRow'

/** How the rotation is drawn: nothing here changes the run. */
export function ViewSettings() {
  const [plain, setPlain] = useUrlFlag(PLAIN_ROWS_FLAG)
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">View</h3>
      <SettingRow
        name="Form darkening"
        hint="Darkens the rows cast while a character is in its second form (Zani's Inferno Mode)."
      >
        <Switch label="Form darkening" isLabelHidden value={!plain} onChange={(on) => setPlain(!on)} />
      </SettingRow>
    </section>
  )
}
