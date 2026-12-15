import { useMemo } from 'react'
import { CANCEL_LINES, cancelColor } from '@/lib/sim/cancelNames'
import { Button, MultiSelect, OptionLabel, Select } from '@/ui'
import { characterLook, echoLook } from '../kitLooks'
import type { Cast } from '../shared/cast'
import type { KitLists } from '../useKitLists'
import { ANY, pickAbilities, type DraftStep } from './rowSearch'
import { abilityOptions, CANCEL_OPTIONS, characterOptions, echoOptions } from './stepOptions'

type Props = {
  step: DraftStep
  index: number
  cast: Cast
  lists: KitLists
  onChange: (next: DraftStep) => void
  onRemove: () => void
}

type Shown = { value: string; label?: string }

const KINDS = [
  { value: 'ability', label: 'Ability' },
  { value: 'echo', label: 'Echo' },
]

function ActionPick({ step, lists, onChange }: Pick<Props, 'step' | 'lists' | 'onChange'>) {
  const isDisabled = step.character === ''
  const abilities = useMemo(() => abilityOptions(step.character, lists), [step.character, lists])
  const echoes = useMemo(() => echoOptions(lists), [lists])
  if (step.kind === 'echo') {
    const echoLine = ({ value, label }: Shown) => (
      <OptionLabel label={label} {...(value === ANY ? {} : echoLook(lists, Number(value)))} />
    )
    return (
      <Select
        label="Echo"
        isLabelHidden
        hasSearch
        placeholder="Echo…"
        options={echoes}
        renderOption={echoLine}
        renderValue={echoLine}
        value={step.picks[0] ?? ''}
        isDisabled={isDisabled}
        onChange={(echo) => onChange({ ...step, picks: [echo] })}
      />
    )
  }
  return (
    <MultiSelect
      label="Ability"
      isLabelHidden
      hasSearch
      placeholder="Ability…"
      triggerDisplay="labels"
      options={abilities}
      value={step.picks}
      isDisabled={isDisabled}
      onChange={(next) => onChange({ ...step, picks: pickAbilities(step.picks, next) })}
    />
  )
}

/** a cancel in its type's color */
const cancelLine = ({ value, label }: Shown) => (
  <OptionLabel label={label} color={value in CANCEL_LINES ? cancelColor(value) : null} />
)

function CharacterPick({ step, cast, lists, onChange }: Omit<Props, 'index' | 'onRemove'>) {
  const characters = useMemo(() => characterOptions([...cast.values()], lists), [cast, lists])
  const nameLine = ({ value, label }: Shown) =>
    value === ANY ? (
      <OptionLabel label={label} color="var(--accent)" />
    ) : (
      <OptionLabel label={label} {...characterLook(cast, Number(value))} />
    )
  // an echo or Any ability is nobody's in particular, so it stays when the character changes
  const pick = (character: string) => {
    const stays = step.kind === 'echo' || step.picks.includes(ANY) || character === step.character
    onChange({ ...step, character, picks: stays ? step.picks : [] })
  }
  return (
    <Select
      label="Character"
      isLabelHidden
      hasSearch
      placeholder="Character…"
      options={characters}
      value={step.character}
      renderOption={nameLine}
      renderValue={nameLine}
      onChange={pick}
    />
  )
}

/** One step of the search: whose row, an ability or an echo, which one, and its cancel. */
export function StepRow({ step, index, cast, lists, onChange, onRemove }: Props) {
  return (
    <div className="lookup-step">
      <span className="wl-mono-dim">{index + 1}</span>
      <CharacterPick step={step} cast={cast} lists={lists} onChange={onChange} />
      <Select
        label="Kind"
        isLabelHidden
        options={KINDS}
        value={step.kind}
        isDisabled={step.character === ''}
        onChange={(kind) => onChange({ ...step, kind: kind === 'echo' ? 'echo' : 'ability', picks: [] })}
      />
      <ActionPick step={step} lists={lists} onChange={onChange} />
      <Select
        label="Cancel"
        isLabelHidden
        options={CANCEL_OPTIONS}
        value={step.cancel}
        isDisabled={step.picks.length === 0}
        renderOption={cancelLine}
        renderValue={cancelLine}
        onChange={(cancel) => onChange({ ...step, cancel })}
      />
      {step.character !== '' && (
        <Button variant="ghost" size="sm" label="✕" tooltip="Remove this step" onClick={onRemove} />
      )}
    </div>
  )
}
