import type { AbilityDetail } from '@/lib/adminTypes'
import type { Skill } from '@/lib/gameTypes'
import { LoadGate, useJson } from '@/ui'
import { EditBody } from '../EditBody'
import type { SwapInOption } from '../EditFields'

type Props = {
  characterId: number
  /** the character's swap-in abilities, for the Swap-in version select */
  swapIns: SwapInOption[]
  abilityId: number
  revision: number
  onSaved: () => void
  onCancel: () => void
}

export function AbilityEditForm({ characterId, swapIns, abilityId, revision, onSaved, onCancel }: Props) {
  const ability = useJson<AbilityDetail>(`/api/admin/abilities/${abilityId}?v=${revision}`)
  const skills = useJson<Skill[]>(`/api/game/characters/${characterId}/skills`)

  return (
    <div className="ability-panel">
      <LoadGate inline loaded={ability}>
        {(detail) => (
          <LoadGate inline loaded={skills}>
            {(list) => (
              <EditBody
                ability={detail}
                skills={list}
                swapIns={swapIns}
                onSaved={onSaved}
                onCancel={onCancel}
              />
            )}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}
