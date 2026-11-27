import { useState } from 'react'
import { draftOf, type AbilityDraft } from '@/lib/abilityDraft'
import type { AbilityDetail } from '@/lib/adminTypes'
import { sendJson } from '@/lib/api'
import type { Skill } from '@/lib/gameTypes'
import { Button, HStack, toastError, toastSuccess } from '@/ui'
import { AirSpansEditor } from './air/AirSpansEditor'
import { EditFields, type SwapInOption } from './EditFields'
import { StepsEditor } from './steps/StepsEditor'
import { SwapBlockEditor } from './steps/SwapBlockEditor'

type Props = {
  ability: AbilityDetail
  skills: Skill[]
  swapIns: SwapInOption[]
  onSaved: () => void
  onCancel: () => void
}

export function EditBody({ ability, skills, swapIns, onSaved, onCancel }: Props) {
  const [draft, setDraft] = useState<AbilityDraft>(() => draftOf(ability))
  const patch = (change: Partial<AbilityDraft>) => setDraft((was) => ({ ...was, ...change }))

  function save() {
    sendJson('PUT', `/api/admin/abilities/${ability.id}`, draft)
      .then(() => {
        toastSuccess(`Saved ${draft.names.en}`)
        onSaved()
      })
      .catch((failure: unknown) => toastError('Could not save the ability', failure))
  }

  return (
    <div className="edit-form">
      <EditFields draft={draft} swapIns={swapIns} onChange={patch} />
      <StepsEditor steps={draft.steps} skills={skills} onChange={(steps) => patch({ steps })} />
      <div className="edit-swaps">
        <SwapBlockEditor
          label="Hard swap block"
          value={draft.hardSwap}
          steps={draft.steps.length}
          onChange={(hardSwap) => patch({ hardSwap })}
        />
        <SwapBlockEditor
          label="Recommended swap block"
          value={draft.recommendedSwap}
          steps={draft.steps.length}
          onChange={(recommendedSwap) => patch({ recommendedSwap })}
        />
      </div>
      <AirSpansEditor
        spans={draft.airSpans}
        steps={draft.steps.length}
        onChange={(airSpans) => patch({ airSpans })}
      />
      <HStack gap={2}>
        <Button variant="primary" size="sm" label="Save" onClick={save} />
        <Button variant="ghost" size="sm" label="Cancel" onClick={onCancel} />
      </HStack>
    </div>
  )
}
