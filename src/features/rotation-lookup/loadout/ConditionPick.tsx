import { useMemo } from 'react'
import type { TermList } from '@/lib/terms'
import { OptionLabel, Select, useTerms } from '@/ui'
import { characterLook, echoLook, sonataLook, weaponLook, type Look } from '../kitLooks'
import type { LookupRow } from '../lookupTypes'
import type { Cast } from '../shared/cast'
import type { KitLists } from '../useKitLists'
import { countValues, type Condition } from './loadoutFilter'
import { valueName } from './loadoutNames'

const ANY: Record<Condition, string> = {
  member: 'Any member',
  weapon: 'Any weapon',
  rank: 'Any rank',
  echo: 'Any main echo',
  sonata: 'Any sonata',
  sequence: 'Any sequence',
  mode: 'Any mode',
}
const NONE = 'any'
/** by value, not by how common: ranks and sequences read in order */
const ORDERED: Condition[] = ['rank', 'sequence']
/** past this many options the dropdown gets a search */
const SEARCH_PAST = 12

type Option = { value: string; label: string; count?: number; look?: Look }

function lookOf(lists: KitLists, cast: Cast, terms: TermList[], [key, value]: [Condition, string]): Look {
  switch (key) {
    case 'member':
      return characterLook(cast, Number(value))
    case 'weapon':
      return weaponLook(lists, terms, Number(value))
    case 'echo':
      return echoLook(lists, Number(value))
    case 'sonata':
      return sonataLook(lists, Number(value))
    default:
      return { icon: null, color: null }
  }
}

type Props = {
  condition: Condition
  rows: LookupRow[]
  cast: Cast
  lists: KitLists
  /** '' for any */
  value: string
  onChange: (value: string) => void
}

/** One loadout condition's dropdown: the values the rotations hold, each with how many members have it. */
export function ConditionPick({ condition, rows, cast, lists, value, onChange }: Props) {
  const { lists: terms } = useTerms()
  const options = useMemo((): Option[] => {
    const counts = countValues(rows, condition)
    if (ORDERED.includes(condition)) {
      counts.sort((a, b) => Number(a[0]) - Number(b[0]))
    }
    const listed = counts.flatMap(([one, count]): Option[] => {
      const label = valueName(lists, cast, condition, one)
      return label === null
        ? []
        : [{ value: one, label, count, look: lookOf(lists, cast, terms, [condition, one]) }]
    })
    return [{ value: NONE, label: ANY[condition] }, ...listed]
  }, [rows, cast, lists, terms, condition])
  const byValue = useMemo(() => new Map(options.map((one) => [one.value, one])), [options])
  const draw = (picked: { value: string; label?: string }, counted: boolean) => {
    const option = byValue.get(picked.value)
    return <OptionLabel label={picked.label} {...option?.look} count={counted ? option?.count : undefined} />
  }
  return (
    <div className="lookup-condition">
      <Select
        label={ANY[condition]}
        isLabelHidden
        size="md"
        hasSearch={options.length > SEARCH_PAST}
        options={options.map((one) => ({ value: one.value, label: one.label }))}
        value={value === '' ? NONE : value}
        renderOption={(one) => draw(one, true)}
        renderValue={(one) => draw(one, false)}
        onChange={(next) => onChange(next === NONE ? '' : next)}
      />
    </div>
  )
}
