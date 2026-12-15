import { Button, SearchAddPicker, TextInput } from '@/ui'
import { Tally } from '../shared/Tally'
import type { useVerificationFilters } from './useVerificationFilters'
import { useVerifyAll } from './useVerifyAll'
import type { VerificationRow } from './verificationTypes'

type Props = {
  filters: ReturnType<typeof useVerificationFilters>
  shown: VerificationRow[]
  /** the Re-verify tab: everything shown can be verified at once */
  canVerifyAll: boolean
  onChanged: () => void
}

/** The bar over a list: the search, who calced it, Refresh, Verify all, and how many are shown. */
export function VerificationBar({ filters, shown, canVerifyAll, onChanged }: Props) {
  const { progress, run } = useVerifyAll(onChanged)
  const judged = shown.filter((row) => row.videoUrl !== null)
  return (
    <div className="lookup-bar">
      <div className="lookup-search">
        <TextInput
          label="Search"
          isLabelHidden
          size="sm"
          value={filters.query}
          placeholder="Search id, type, info, character, author, calcer"
          onChange={filters.setQuery}
        />
      </div>
      <SearchAddPicker
        label="Calced by"
        width={240}
        placeholder={`Search ${filters.ownerCounts.length} calcers…`}
        options={filters.ownerCounts}
        picked={filters.owners.picked}
        onToggle={filters.owners.toggle}
      />
      <Button variant="ghost" size="sm" label="Refresh" tooltip="Load the lists again" onClick={onChanged} />
      {canVerifyAll && judged.length > 0 && (
        <Button
          size="sm"
          variant="accent"
          label={
            progress === null ? `Verify all ${judged.length}` : `Verifying ${progress.at}/${progress.total}…`
          }
          tooltip="Verify every rotation listed here"
          isDisabled={progress !== null}
          onClick={() => void run(judged)}
        />
      )}
      <Tally parts={[{ count: shown.length, one: 'rotation', many: 'rotations' }]} />
    </div>
  )
}
