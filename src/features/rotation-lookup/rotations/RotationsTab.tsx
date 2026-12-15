import { useMemo } from 'react'
import { ProgressDialog, useUrlParam } from '@/ui'
import { LookupFilters } from '../shared/LookupFilters'
import { LookupTable } from '../shared/LookupTable'
import { useLookupSort } from '../shared/useLookupSort'
import { useOpenRow } from '../shared/useOpenRow'
import { usePicks } from '../shared/usePicks'
import type { TabProps } from '../tabProps'
import { FiguresDialog } from './FiguresDialog'
import { mostRolls, ROLL_CAP, rotationSorters, type View } from './rotationFigures'
import { RotationsBar } from './RotationsBar'
import { rotationsColumns } from './rotationsColumns'
import { ViewChips } from './ViewChips'
import { useRotationActions } from './useRotationActions'

/** Every rotation with its figures or its Energy needs, and recalculating, publishing and unpublishing. */
export function RotationsTab({ rows, filters, cast, calculations, reload }: TabProps) {
  const [view, setView] = useUrlParam<View>('view', 'figures', ['figures', 'energy'])
  const sorters = useMemo(() => rotationSorters(cast), [cast])
  const { sorted, ...sort } = useLookupSort(filters.shown, sorters)
  const picks = usePicks(sorted)
  const actions = useRotationActions(calculations, reload)
  const opened = useOpenRow(rows)
  const over = sorted.filter((row) => (mostRolls(row) ?? 0) > ROLL_CAP).length
  return (
    <>
      <LookupFilters filters={filters} extra={<ViewChips view={view} over={over} onView={setView} />} />
      <RotationsBar
        filters={filters}
        shown={sorted.length}
        picked={sorted.filter((row) => picks.has(row.id))}
        actions={actions}
        onReload={reload}
      />
      <LookupTable
        rows={sorted}
        columns={rotationsColumns(cast, view, actions, opened.open)}
        sort={sort}
        picks={picks}
        onOpen={opened.open}
      />
      {opened.row !== undefined && (
        <FiguresDialog
          row={opened.row}
          cast={cast}
          actions={actions}
          calculations={calculations}
          onClose={opened.close}
        />
      )}
      {actions.unpublishing !== null && (
        <ProgressDialog
          title="Unpublishing"
          label="Taking the published copies down"
          {...actions.unpublishing}
        />
      )}
    </>
  )
}
