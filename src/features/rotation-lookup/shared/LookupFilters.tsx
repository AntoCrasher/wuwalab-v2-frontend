import type { ReactNode } from 'react'
import type { PublishState } from '@/lib/publishing'
import { Chip, ChipRow, SearchAddPicker } from '@/ui'
import type { LookupFilterState } from './useLookupFilters'
import type { VerifiedPick } from './useStandingFilters'

const STATES: [PublishState, string, string][] = [
  ['published', 'Published', 'Published, with nothing changed since'],
  ['edited', 'Edited', 'Published, and changed since'],
  ['draft', 'Draft', 'Never published'],
]

function VerifiedChips({ filters }: { filters: LookupFilterState }) {
  const { verified, verifiedCounts, toggleVerified } = filters
  const chip = (pick: Exclude<VerifiedPick, ''>, label: string, tooltip: string) => (
    <Chip
      label={label}
      tooltip={tooltip}
      count={verifiedCounts[pick]}
      isOn={verified === pick}
      onToggle={() => toggleVerified(pick)}
    />
  )
  return (
    <>
      {chip('1', 'Verified', 'Checked against its video by a moderator')}
      {chip('0', 'Not verified', 'Everything else, published or not')}
    </>
  )
}

function CharacterChips({ filters }: { filters: LookupFilterState }) {
  const { characters, match, setMatch, order, setOrder, castCounts } = filters
  const any = match === 'any'
  const byCount = order === 'count'
  return (
    <ChipRow>
      <Chip
        label={any ? 'Has any of' : 'Needs all of'}
        tooltip={
          any
            ? 'Matches any picked character. Click for teams that must have every one'
            : 'Teams must have every picked character. Click for any of them'
        }
        isOn={false}
        onToggle={() => setMatch(any ? 'all' : 'any')}
      />
      <Chip
        label={byCount ? 'By count' : 'By index'}
        tooltip={
          byCount ? 'Most rotations first. Click for newest first' : 'Newest first. Click for most rotations'
        }
        isOn={false}
        onToggle={() => setOrder(byCount ? 'index' : 'count')}
      />
      <span className="wl-chip-split" />
      <Chip label="All" isOn={characters.picked.size === 0} onToggle={() => characters.set([])} />
      {castCounts.map((one) => (
        <Chip
          key={one.key}
          label={one.name}
          color={one.color}
          count={one.count}
          isOn={characters.picked.has(one.key)}
          onToggle={() => characters.toggle(one.key)}
        />
      ))}
    </ChipRow>
  )
}

/** v1's rotation filters: the state, verified or not, who calced it, the characters; `extra`: a tab's own chips. */
export function LookupFilters({ filters, extra }: { filters: LookupFilterState; extra?: ReactNode }) {
  const { states, owners, ownerCounts } = filters
  return (
    <div className="lookup-filters">
      <ChipRow>
        <Chip label="Any state" isOn={states.picked.size === 0} onToggle={() => states.set([])} />
        <VerifiedChips filters={filters} />
        {STATES.map(([state, label, tooltip]) => (
          <Chip
            key={state}
            label={label}
            tooltip={tooltip}
            count={filters.stateCount(state)}
            isOn={states.picked.has(state)}
            onToggle={() => states.toggle(state)}
          />
        ))}
        <Chip
          label="Failed"
          tooltip="Only rotations whose last calculation had an error"
          count={filters.failedCount}
          isOn={filters.failedOnly}
          onToggle={() => filters.setFailedOnly(!filters.failedOnly)}
        />
        {extra !== undefined && <span className="wl-chip-split" />}
        {extra}
      </ChipRow>
      <SearchAddPicker
        label="Calced by"
        width={240}
        placeholder={`Search ${ownerCounts.length} calcers…`}
        options={ownerCounts}
        picked={owners.picked}
        onToggle={owners.toggle}
      />
      <CharacterChips filters={filters} />
    </div>
  )
}
