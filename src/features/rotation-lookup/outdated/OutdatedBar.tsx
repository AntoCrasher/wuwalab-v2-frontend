import { Button } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { countText } from '../rotations/rotationActions'
import type { RotationActions } from '../rotations/useRotationActions'
import { LookupBar } from '../shared/LookupBar'
import type { LookupFilterState } from '../shared/useLookupFilters'

type Props = {
  filters: LookupFilterState
  shown: LookupRow[]
  picked: LookupRow[]
  actions: RotationActions
  onReload: () => void
}

/** Checks the ticked rotations, or all the filters show; recalculates only ticked ones. */
export function OutdatedBar({ filters, shown, picked, actions, onReload }: Props) {
  const ticked = picked.length > 0
  return (
    <LookupBar filters={filters} onReload={onReload} shown={shown.length} selected={picked.length}>
      <Button
        variant="primary"
        size="sm"
        label={ticked ? `Check ${picked.length} selected` : `Check ${countText(shown.length)}`}
        isDisabled={shown.length === 0}
        onClick={() => void actions.run('check', ticked ? picked : shown)}
      />
      {ticked && (
        <Button
          variant="success"
          size="sm"
          label={`Recalculate ${picked.length}`}
          onClick={() => void actions.run('recalculate', picked)}
        />
      )}
    </LookupBar>
  )
}
