import './abilityAdmin.css'
import { useState } from 'react'
import type { AbilityFrames, AbilityPage } from '@/lib/frameTypes'
import { Button, GridCheck, GridSelect, toastError, toastSuccess } from '@/ui'
import { AbilityRun } from './AbilityRun'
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

/** The page section, picked from the fixed list; none picked: the one its genre gives is shown as picked. */
function SectionField({
  ability,
  onSet,
}: {
  ability: AbilityFrames
  onSet: (section: string | null) => void
}) {
  const auto = genreSectionOf(ability)
  const labels = SECTION_LABELS.includes(auto) ? SECTION_LABELS : [...SECTION_LABELS, auto]
  return (
    <>
      <span className="fd-meta-key">Section</span>
      <span className="aa-section">
        <GridSelect
          label="Section"
          value={ability.page?.section ?? auto}
          options={labels.map((label) => ({ value: label, label }))}
          onChange={(value) => onSet(value === auto ? null : value)}
        />
      </span>
    </>
  )
}

/** The ability's section and its place in it. */
function Place({
  ability,
  admin,
  isBusy,
  onMove,
}: {
  ability: AbilityFrames
  admin: FrameAdmin
  isBusy: boolean
  onMove: (step: -1 | 1) => void
}) {
  const change = useChange(admin)
  return (
    <>
      <SectionField
        ability={ability}
        onSet={(section) => change.run(() => savePage(admin, ability.abilityId, { section }))}
      />
      <Button variant="ghost" size="sm" label="↑" isDisabled={isBusy} onClick={() => onMove(-1)} />
      <Button variant="ghost" size="sm" label="↓" isDisabled={isBusy} onClick={() => onMove(1)} />
    </>
  )
}

/** The ability whose section and place this entry sets: its own, or its ability's when only variants are listed. */
function owner(ability: AbilityFrames, admin: FrameAdmin): AbilityFrames | null {
  if (ability.variant === undefined) {
    return ability
  }
  const same = admin.abilities.filter((one) => one.abilityId === ability.abilityId)
  const base = same.find((one) => one.variant === undefined)
  const first = same.find((one) => one.variant !== undefined)
  return base?.variantRequired === true && first?.variant === ability.variant ? base : null
}

/**
 * /admin/abilities' controls in an open ability or variant: hidden from the public page, its section and place (the
 * ability's row only), what is played before and after it, its sequence and variants (a change resimulates it).
 */
export function AbilityAdmin({ ability, neighbors, admin }: Props) {
  const change = useChange(admin)
  const id = ability.abilityId
  const { variant } = ability
  const own = owner(ability, admin)
  const resimulated = `${ability.name} resimulated`
  const move = (step: -1 | 1) => {
    const ids = moved(admin, neighbors, id, step)
    if (ids !== null) {
      change.run(() => saveOrder(admin, ids))
    }
  }
  const run = (page: Partial<AbilityPage>) =>
    change.run(() => savePage(admin, id, page, variant).then(() => resimulateAbility(admin, id)), resimulated)
  return (
    <div className="aa">
      <div className="aa-line">
        <GridCheck
          label="Hidden"
          value={ability.page?.hidden ?? false}
          onChange={(hidden) => change.run(() => savePage(admin, id, { hidden }, variant))}
        />
        <span className="fd-meta-key">Hidden</span>
        {own !== null && <Place ability={own} isBusy={change.busy} onMove={move} admin={admin} />}
        <span className="aa-spacer" />
        <Button
          variant="ghost"
          size="sm"
          label={change.busy ? 'Working…' : 'Resimulate'}
          isDisabled={change.busy}
          onClick={() => change.run(() => resimulateAbility(admin, id), resimulated)}
        />
      </div>
      <AbilityRun ability={ability} admin={admin} onRun={run} />
    </div>
  )
}
