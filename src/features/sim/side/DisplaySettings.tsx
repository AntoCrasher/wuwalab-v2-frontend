import { Switch, useUrlFlag } from '@/ui'
import { useHiddenList } from '../useHiddenList'
import {
  ALL_WARNINGS,
  COLUMNS_OPEN_FLAG,
  HIDDEN_COLUMNS_PARAM,
  HIDDEN_WARNINGS_PARAM,
  HIDEABLE_COLUMNS,
  LOCK_PROGRESS_FLAG,
  PLAIN_ROWS_FLAG,
  WARNING_KINDS,
  WARNINGS_OPEN_FLAG,
} from '../viewFlags'
import { SettingFold } from './SettingFold'
import { SettingRow } from './SettingRow'

/** How the rows are drawn. */
function RowSettings() {
  const [plain, setPlain] = useUrlFlag(PLAIN_ROWS_FLAG)
  const [lock, setLock] = useUrlFlag(LOCK_PROGRESS_FLAG)
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Rows</h3>
      <SettingRow
        name="Form darkening"
        hint="Darkens the rows cast while a character is in its second form (Zani's Inferno Mode)."
      >
        <Switch label="Form darkening" isLabelHidden value={!plain} onChange={(on) => setPlain(!on)} />
      </SettingRow>
      <SettingRow name="Lock on progress" hint="While a run calculates, the view follows the row it is on.">
        <Switch label="Lock on progress" isLabelHidden value={lock} onChange={setLock} />
      </SettingRow>
    </section>
  )
}

/** v1's Columns: the row opens a switch for each of the rotation table's columns, and says how many are hidden. */
function ColumnSettings() {
  const [hidden, setHidden] = useHiddenList(HIDDEN_COLUMNS_PARAM)
  const [open, setOpen] = useUrlFlag(COLUMNS_OPEN_FLAG)
  const off = HIDEABLE_COLUMNS.filter(([key]) => hidden.includes(key)).length
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Columns</h3>
      <SettingFold
        name="Columns"
        hint="Which of the rotation table's columns show."
        note={`${HIDEABLE_COLUMNS.length} columns`}
        open={open}
        onOpen={setOpen}
        control={<span className="side-settings-value">{off === 0 ? 'All shown' : `${off} hidden`}</span>}
      >
        {HIDEABLE_COLUMNS.map(([key, name]) => (
          <SettingRow key={key} name={name} hint="">
            <Switch
              label={name}
              isLabelHidden
              value={!hidden.includes(key)}
              onChange={(on) => setHidden(key, !on)}
            />
          </SettingRow>
        ))}
      </SettingFold>
    </section>
  )
}

/** v1's Warnings: the master switch as the main setting, a switch per kind under it; with it off each kind keeps its state. */
function WarningSettings() {
  const [hidden, setHidden] = useHiddenList(HIDDEN_WARNINGS_PARAM)
  const [open, setOpen] = useUrlFlag(WARNINGS_OPEN_FLAG)
  const all = !hidden.includes(ALL_WARNINGS)
  const off = WARNING_KINDS.filter(([key]) => hidden.includes(key)).length
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Warnings</h3>
      <SettingFold
        name="All warnings"
        hint="Hide every warning for now. Errors always show."
        note={off === 0 ? `${WARNING_KINDS.length} kinds` : `${off} of ${WARNING_KINDS.length} hidden`}
        open={open}
        onOpen={setOpen}
        control={
          <Switch
            label="All warnings"
            isLabelHidden
            value={all}
            onChange={(on) => setHidden(ALL_WARNINGS, !on)}
          />
        }
      >
        {WARNING_KINDS.map(([key, name, hint]) => (
          <SettingRow
            key={key}
            name={
              <>
                <span className={`side-settings-swatch rot-row-warning-bar--${key}`} />
                {name}
              </>
            }
            hint={hint}
          >
            <Switch
              label={name}
              isLabelHidden
              isDisabled={!all}
              value={!hidden.includes(key)}
              onChange={(on) => setHidden(key, !on)}
            />
          </SettingRow>
        ))}
      </SettingFold>
    </section>
  )
}

/** The Display settings: nothing here changes the run. */
export function DisplaySettings() {
  return (
    <>
      <RowSettings />
      <ColumnSettings />
      <WarningSettings />
    </>
  )
}
