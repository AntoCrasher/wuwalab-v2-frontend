import type { AbilityDraft } from '@/lib/abilityDraft'
import { CAST_BY, CAST_BY_LABELS, LANGUAGE_LABELS, LANGUAGES, type CastBy } from '@/lib/adminTypes'
import { GridCheck, GridSelect, GridText } from '@/ui'

/** A swap-in ability of the character, as the Swap-in select lists it. */
export type SwapInOption = { id: number; name: string }

type Props = {
  draft: AbilityDraft
  swapIns: SwapInOption[]
  onChange: (patch: Partial<AbilityDraft>) => void
}

const NO_SWAP_IN = 'none'

const DRAFT_OPTIONS = [
  { value: 'draft', label: 'draft' },
  { value: 'confirmed', label: 'confirmed' },
]

function castByOf(value: string): CastBy {
  const castBy = CAST_BY.find((candidate) => candidate === value)
  if (castBy === undefined) {
    throw new Error(`unknown cast-by ${value}`)
  }
  return castBy
}

/**
 * The attack's swap-in version (not on a swap-in itself): the sim then lists only this attack, and plays the version
 * where the game would. A swap-in no attack names stays listed (a unique one).
 */
function SwapInField({ draft, swapIns, onChange }: Props) {
  if (draft.castBy === 'swap_in' || swapIns.length === 0) {
    return null
  }
  return (
    <div className="edit-field edit-swap-in">
      <span className="ce-label">Swap-in version</span>
      <GridSelect
        label="Swap-in version"
        value={draft.swapIn === null ? NO_SWAP_IN : String(draft.swapIn)}
        options={[
          { value: NO_SWAP_IN, label: 'none' },
          ...swapIns.map((one) => ({ value: String(one.id), label: one.name })),
        ]}
        onChange={(value) => onChange({ swapIn: value === NO_SWAP_IN ? null : Number(value) })}
      />
    </div>
  )
}

/** The names: one per language, and the sim name beside them. */
function NamesField({ draft, onChange }: Pick<Props, 'draft' | 'onChange'>) {
  return (
    <div className="edit-field">
      <span className="ce-label">Names</span>
      <div className="edit-names">
        {LANGUAGES.map((language) => (
          <GridText
            key={language}
            label={`${LANGUAGE_LABELS[language]} name`}
            placeholder={LANGUAGE_LABELS[language]}
            value={draft.names[language]}
            onChange={(name) => onChange({ names: { ...draft.names, [language]: name } })}
          />
        ))}
        {/* the sim's name for it (rows, its list, casts); empty: the English name. The frame data keeps the full name */}
        <GridText
          label="Sim name"
          placeholder="Sim name (empty: the English name)"
          value={draft.simName}
          onChange={(simName) => onChange({ simName })}
        />
      </div>
    </div>
  )
}

export function EditFields({ draft, swapIns, onChange }: Props) {
  return (
    <>
      <NamesField draft={draft} onChange={onChange} />
      <div className="edit-flags">
        <div className="edit-field edit-draft">
          <span className="ce-label">Draft</span>
          <GridSelect
            label="Draft"
            value={draft.isDraft ? 'draft' : 'confirmed'}
            options={DRAFT_OPTIONS}
            onChange={(state) => onChange({ isDraft: state === 'draft' })}
          />
        </div>
        <div className="edit-field edit-cast-by">
          <span className="ce-label">Cast by</span>
          <GridSelect
            label="Cast by"
            value={draft.castBy}
            options={CAST_BY.map((castBy) => ({ value: castBy, label: CAST_BY_LABELS[castBy] }))}
            onChange={(value) => onChange({ castBy: castByOf(value) })}
          />
        </div>
        <div className="edit-field edit-sub-row">
          <span className="ce-label">Sub-row</span>
          <GridCheck
            label="Shown under the row that set it off"
            value={draft.subRow}
            onChange={(subRow) => onChange({ subRow })}
          />
        </div>
        <SwapInField draft={draft} swapIns={swapIns} onChange={onChange} />
      </div>
    </>
  )
}
