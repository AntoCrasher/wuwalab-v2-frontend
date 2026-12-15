import { CANCEL_LINES } from '@/lib/sim/cancelNames'
import { listLabels, type RowName } from '@/lib/sim/rowNames'
import type { SiteCharacter } from '@/lib/siteCharacter'
import type { KitLists } from '../useKitLists'
import { ANY, MISSING } from './rowSearch'

type Option = { value: string; label: string }

/** what a Cancel dropdown asks for beside a type: no cancel, or one the row can no longer have */
const NO_CANCEL = 'none'

export const characterOptions = (cast: SiteCharacter[], lists: KitLists): Option[] => [
  { value: ANY, label: 'Any character' },
  ...cast
    .filter((one) => lists.characters.has(one.id))
    .sort((a, b) => b.releaseOrder - a.releaseOrder)
    .map((one) => ({ value: String(one.id), label: one.railName })),
]

const optionsOf = (names: RowName[]): Option[] => {
  const labels = listLabels(names)
  return names.map((one) => ({ value: String(one.id), label: labels.get(one.id) ?? one.name }))
}

/** The rows every character has (Jump, Dash, Dodge, Swap In): what Any character can be asked for. */
function sharedNames(lists: KitLists): RowName[] {
  const [first, ...rest] = [...lists.characters.values()]
  return (first?.rows ?? []).filter(
    (name) => typeof name.id === 'string' && rest.every((one) => one.rows.some((row) => row.id === name.id)),
  )
}

export const abilityOptions = (character: string, lists: KitLists): Option[] => [
  { value: ANY, label: 'Any ability' },
  { value: MISSING, label: 'Missing ability' },
  ...optionsOf(
    character === ANY ? sharedNames(lists) : (lists.characters.get(Number(character))?.rows ?? []),
  ),
]

export const echoOptions = (lists: KitLists): Option[] => [
  { value: ANY, label: 'Any echo' },
  ...[...lists.echoes.values()]
    .map((one) => ({ value: String(one.id), label: one.name }))
    .sort((a, b) => a.label.localeCompare(b.label)),
]

export const CANCEL_OPTIONS: Option[] = [
  { value: ANY, label: 'Any cancel' },
  { value: NO_CANCEL, label: 'No cancel' },
  ...Object.entries(CANCEL_LINES).map(([value, label]) => ({ value, label })),
]
