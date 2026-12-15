import { Chip, ChipRow, EmptyNote } from '@/ui'
import type { TabProps } from '../tabProps'
import type { KitLists } from '../useKitLists'
import { FoundRotations } from './FoundRotations'
import type { SearchMode } from './rowSearch'
import { StepRow } from './StepRow'
import { useRowSearch } from './useRowSearch'

const HEADS = ['#', 'Character', 'Kind', 'Action', 'Cancel']

const MODES: [SearchMode, string, string][] = [
  ['adjacent', 'In a row', 'The steps are consecutive rows'],
  ['ordered', 'In order', 'The steps come in this order, with any rows between them'],
]

type Props = Pick<TabProps, 'rows' | 'cast' | 'reload'> & { lists: KitLists; version: number }

/** Which rotations hold a row, a cancel or a run of rows, and on which row numbers. */
export function RowsTab({ rows, cast, lists, version, reload }: Props) {
  const search = useRowSearch((id) => lists.characters.has(id), version)
  const { steps, mode, setMode, count, matches, error, loading } = search
  return (
    <>
      <div className="lookup-steps">
        <div className="lookup-step lookup-step--head">
          {HEADS.map((head) => (
            <span key={head}>{head}</span>
          ))}
        </div>
        {steps.map((step, index) => (
          <StepRow
            key={step.key}
            step={step}
            index={index}
            cast={cast}
            lists={lists}
            onChange={search.update}
            onRemove={() => search.remove(step.key)}
          />
        ))}
      </div>
      <div className="lookup-bar">
        {count > 1 && (
          <ChipRow>
            {MODES.map(([key, label, tooltip]) => (
              <Chip
                key={key}
                label={label}
                tooltip={tooltip}
                isOn={mode === key}
                onToggle={() => setMode(key)}
              />
            ))}
          </ChipRow>
        )}
        {loading && <span className="lookup-note">Searching…</span>}
      </div>
      {error !== null && <EmptyNote>The search failed: {error}</EmptyNote>}
      {matches !== null && error === null && (
        <FoundRotations rows={rows} cast={cast} matches={matches} reload={reload} />
      )}
    </>
  )
}
