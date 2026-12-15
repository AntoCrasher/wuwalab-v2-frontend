import { Button } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { LookupBar } from '../shared/LookupBar'
import type { LookupFilterState } from '../shared/useLookupFilters'
import { ACTIONS, BULK, offered } from './rotationActions'
import type { RotationActions } from './useRotationActions'

type Props = {
  filters: LookupFilterState
  shown: number
  picked: LookupRow[]
  actions: RotationActions
  onReload: () => void
}

/** The bar with a button per action that fits some of the ticked rows. */
export function RotationsBar({ filters, shown, picked, actions, onReload }: Props) {
  const free = picked.filter((row) => actions.jobOf(row.id) === null)
  return (
    <LookupBar filters={filters} onReload={onReload} shown={shown} selected={picked.length}>
      {BULK.map((kind) => {
        const rows = free.filter((row) => offered(row).includes(kind))
        return (
          rows.length > 0 && (
            <Button
              key={kind}
              variant={ACTIONS[kind].variant}
              size="sm"
              label={`${ACTIONS[kind].label} ${rows.length}`}
              onClick={() => void actions.run(kind, rows)}
            />
          )
        )
      })}
    </LookupBar>
  )
}
