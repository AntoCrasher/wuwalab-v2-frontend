import type { AbilityFrames, AbilityPage } from '@/lib/frameTypes'
import { cancelLabel } from '@/lib/sim/cancelNames'
import { Chip, GridSelect } from '@/ui'
import type { FrameAdmin } from './frames/frameAdmin'

type Props = {
  ability: AbilityFrames
  admin: FrameAdmin
  /** saves the change and resimulates the ability */
  onRun: (page: Partial<AbilityPage>) => void
}

const VARIANTS = ['hold', 'spread', 'snip']
const SAME = 'same'

/** The character's plain abilities but this one, as picker options. */
function optionsOf(ability: AbilityFrames, admin: FrameAdmin) {
  return admin.abilities
    .filter((one) => one.variant === undefined && one.abilityId !== ability.abilityId)
    .map((one) => ({ value: String(one.abilityId), label: one.name }))
}

/** The abilities played before it: one chip each (a click takes it out), and a picker to add one at the end. */
function Setup({ ability, admin, onRun }: Props) {
  const own = ability.page?.setup ?? null
  const base = admin.abilities.find((one) => one.abilityId === ability.abilityId && one.variant === undefined)
  const setup = own ?? base?.page?.setup ?? []
  const nameOf = (id: number) => admin.abilities.find((one) => one.abilityId === id)?.name ?? `#${id}`
  return (
    <div className="aa-line">
      <span className="fd-meta-key">Setup</span>
      {setup.length === 0 && <span className="fd-dim">played alone</span>}
      {setup.map((id, index) => (
        <Chip
          key={`${id}-${index}`}
          label={`${nameOf(id)} ✕`}
          isOn
          tooltip="Take it out"
          onToggle={() => onRun({ setup: setup.filter((_, at) => at !== index) })}
        />
      ))}
      <span className="aa-pick">
        <GridSelect
          label="Add a setup ability"
          value=""
          options={[{ value: '', label: 'Add before it…' }, ...optionsOf(ability, admin)]}
          onChange={(value) => value !== '' && onRun({ setup: [...setup, Number(value)] })}
        />
      </span>
      {ability.variant !== undefined && own !== null && (
        <Chip label="Same as the ability" isOn={false} onToggle={() => onRun({ setup: null })} />
      )}
    </div>
  )
}

/** The next attack (its start is this one's total frames, as the sim's next row), and the sequence its run is at. */
function AfterAndSequence({ ability, admin, onRun }: Props) {
  const isVariant = ability.variant !== undefined
  const sequence = ability.page?.sequence ?? null
  const nodes = [0, 1, 2, 3, 4, 5, 6].map((node) => ({ value: String(node), label: `S${node}` }))
  return (
    <div className="aa-line">
      <span className="fd-meta-key">Next attack</span>
      <span className="aa-pick">
        <GridSelect
          label="The next attack"
          value={String(ability.page?.after ?? '')}
          options={[{ value: '', label: 'None (plays to its end)' }, ...optionsOf(ability, admin)]}
          onChange={(value) => onRun({ after: value === '' ? null : Number(value) })}
        />
      </span>
      <span className="fd-meta-key">Sequence</span>
      <span className="aa-section">
        <GridSelect
          label="Sequence"
          value={sequence === null ? SAME : String(sequence)}
          options={isVariant ? [{ value: SAME, label: 'Same as the ability' }, ...nodes] : nodes}
          onChange={(value) => onRun({ sequence: value === SAME ? null : Number(value) })}
        />
      </span>
    </div>
  )
}

/** Which variants the ability lists: the ones its key gives (Auto), or the ones switched on by hand. */
function Variants({ ability, admin, onRun }: Props) {
  const picked = ability.page?.variants ?? null
  const found = admin.abilities
    .filter((one) => one.abilityId === ability.abilityId && one.variant !== undefined)
    .map((one) => one.variant ?? '')
  const on = picked ?? found
  const toggle = (variant: string) =>
    onRun({ variants: on.includes(variant) ? on.filter((one) => one !== variant) : [...on, variant] })
  return (
    <div className="aa-line">
      <span className="fd-meta-key">Variants</span>
      <Chip
        label="Auto"
        isOn={picked === null}
        tooltip="The variants its key gives"
        onToggle={() => onRun({ variants: picked === null ? found : null })}
      />
      {[...new Set([...VARIANTS, ...found])].map((variant) => (
        <Chip
          key={variant}
          label={cancelLabel(variant)}
          isOn={on.includes(variant)}
          onToggle={() => toggle(variant)}
        />
      ))}
    </div>
  )
}

/** How the ability's run is played on /admin/abilities: what comes before and after it, its sequence, its variants. */
export function AbilityRun(props: Props) {
  const { ability } = props
  return (
    <>
      <Setup {...props} />
      <AfterAndSequence {...props} />
      {ability.variant === undefined && <Variants {...props} />}
      {(ability.failed ?? null) !== null && <div className="aa-failed">{ability.failed}</div>}
      {(ability.nextError ?? null) !== null && (
        <div className="aa-failed">Next attack never started: {ability.nextError}</div>
      )}
    </>
  )
}
