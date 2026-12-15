import { useMemo } from 'react'
import { Chip, pixel, useUrlFlag, type TableColumn } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { LookupBar } from '../shared/LookupBar'
import { LookupFilters } from '../shared/LookupFilters'
import { LookupTable } from '../shared/LookupTable'
import { teamColumns } from '../shared/teamColumns'
import { useLookupSort } from '../shared/useLookupSort'
import { useOpenRow } from '../shared/useOpenRow'
import type { TabProps } from '../tabProps'
import { TimingCell } from './TimingCell'
import { TimingDialog } from './TimingDialog'
import { isStandard, TIMING_FIELDS, timingSorters } from './timingFields'
import { useTimingSave, type TimingSave } from './useTimingSave'

const DEFAULTS = TIMING_FIELDS.map((field) => `${field.label} ${field.standard}${field.unit}`).join(', ')

const timingColumns = (saving: TimingSave['saving'], save: TimingSave['save']): TableColumn<LookupRow>[] =>
  TIMING_FIELDS.map((field) => ({
    key: field.key,
    header: field.label,
    sortable: true,
    width: pixel(104),
    align: 'end',
    renderCell: (row) => (
      <TimingCell
        row={row}
        field={field}
        saving={saving.get(row.id) === field.key}
        locked={saving.has(row.id)}
        onSave={(value) => void save(row.id, field.key, field.change(value))}
      />
    ),
  }))

/** Every rotation's timing settings side by side, so the odd one stands out; each is edited in place. */
export function TimingTab({ rows, filters, cast, reload, onRow }: TabProps) {
  const [offOnly, setOffOnly] = useUrlFlag('off')
  const { saving, save } = useTimingSave(onRow)
  const opened = useOpenRow(rows)
  const off = useMemo(() => filters.shown.filter((row) => !isStandard(row)), [filters.shown])
  const sorters = useMemo(() => timingSorters(cast), [cast])
  const { sorted, ...sort } = useLookupSort(offOnly ? off : filters.shown, sorters)
  const columns = [...teamColumns<LookupRow>(cast, opened.open), ...timingColumns(saving, save)]
  const openRow = opened.row
  return (
    <>
      <LookupFilters
        filters={filters}
        extra={
          <Chip
            label="Non-default"
            tooltip={`Only rotations with a setting that is not the default (${DEFAULTS})`}
            count={off.length}
            isOn={offOnly}
            onToggle={() => setOffOnly(!offOnly)}
          />
        }
      />
      <LookupBar filters={filters} onReload={reload} shown={sorted.length} />
      <LookupTable rows={sorted} columns={columns} sort={sort} onOpen={opened.open} />
      {openRow !== undefined && (
        <TimingDialog
          row={openRow}
          cast={cast}
          saving={saving.has(openRow.id)}
          onSave={(change) => save(openRow.id, 'dialog', change)}
          onClose={opened.close}
        />
      )}
    </>
  )
}
