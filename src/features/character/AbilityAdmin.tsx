import './abilityAdmin.css'
import { useState } from 'react'
import type { AbilityFrames } from '@/lib/frameTypes'
import { Button, Chip, GridCheck, GridSelect, toastError, toastSuccess } from '@/ui'
import { moved, resimulateAbility, saveOrder, savePage, type FrameAdmin } from './frames/frameAdmin'
import { genreSectionOf, SECTION_LABELS } from './frames/frameSections'

type Props = { ability: AbilityFrames; neighbors: AbilityFrames[]; admin: FrameAdmin }

/** Runs a change, then reloads the page; a failure is toasted. */
function useChange(admin: FrameAdmin) {
  const [busy, setBusy] = useState(false)
  return {
    busy,
    run(work: () => Promise<unknown>, done?: string) {
      setBusy(true)
      work()
        .then(() => {
          if (done !== undefined) {
            toastSuccess(done)
          }
          admin.onChanged()
        })
        .catch((failure: unknown) => toastError('Could not save', failure))
        .finally(() => setBusy(false))
    },
  }
}

/** The abilities played before it: one chip each (a click takes it out), and a picker to add one at the end. */
function Setup({
  ability,
  admin,
  onSetup,
}: {
  ability: AbilityFrames
  admin: FrameAdmin
  onSetup: (setup: number[]) => void
}) {
  const setup = ability.page?.setup ?? []
  const nameOf = (id: number) => admin.abilities.find((one) => one.abilityId === id)?.name ?? `#${id}`
  const options = admin.abilities
    .filter((one) => one.abilityId !== ability.abilityId)
    .map((one) => ({ value: String(one.abilityId), label: one.name }))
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
          onToggle={() => onSetup(setup.filter((_, at) => at !== index))}
        />
      ))}
      <span className="aa-pick">
        <GridSelect
          label="Add a setup ability"
          value=""
          options={[{ value: '', label: 'Add before it…' }, ...options]}
          onChange={(value) => value !== '' && onSetup([...setup, Number(value)])}
        />
      </span>
    </div>
  )
}

/** The page section, picked from the fixed list; none picked: the one its genre gives, named in the first option. */
function SectionField({
  ability,
  onSet,
}: {
  ability: AbilityFrames
  onSet: (section: string | null) => void
}) {
  const auto = genreSectionOf(ability)
  return (
    <>
      <span className="fd-meta-key">Section</span>
      <span className="aa-section">
        <GridSelect
          label="Section"
          value={ability.page?.section ?? ''}
          options={[
            { value: '', label: `Not set (${auto})` },
            ...SECTION_LABELS.map((label) => ({ value: label, label })),
          ]}
          onChange={(value) => onSet(value === '' ? null : value)}
        />
      </span>
    </>
  )
}

/**
 * /admin/abilities' controls in an open ability: hidden from the public page, a section label, its place in its
 * section, the abilities played before it (a change resimulates it), and resimulating it.
 */
export function AbilityAdmin({ ability, neighbors, admin }: Props) {
  const change = useChange(admin)
  const id = ability.abilityId
  const move = (step: -1 | 1) => {
    const ids = moved(admin, neighbors, id, step)
    if (ids !== null) {
      change.run(() => saveOrder(admin, ids))
    }
  }
  const setup = (next: number[]) =>
    change.run(
      () => savePage(admin, id, { setup: next }).then(() => resimulateAbility(admin, id)),
      `${ability.name} resimulated`,
    )
  return (
    <div className="aa">
      <div className="aa-line">
        <GridCheck
          label="Hidden"
          value={ability.page?.hidden ?? false}
          onChange={(hidden) => change.run(() => savePage(admin, id, { hidden }))}
        />
        <span className="fd-meta-key">Hidden</span>
        <SectionField
          ability={ability}
          onSet={(section) => change.run(() => savePage(admin, id, { section }))}
        />
        <Button variant="ghost" size="sm" label="↑" isDisabled={change.busy} onClick={() => move(-1)} />
        <Button variant="ghost" size="sm" label="↓" isDisabled={change.busy} onClick={() => move(1)} />
        <span className="aa-spacer" />
        <Button
          variant="ghost"
          size="sm"
          label={change.busy ? 'Working…' : 'Resimulate'}
          isDisabled={change.busy}
          onClick={() => change.run(() => resimulateAbility(admin, id), `${ability.name} resimulated`)}
        />
      </div>
      <Setup ability={ability} admin={admin} onSetup={setup} />
    </div>
  )
}
