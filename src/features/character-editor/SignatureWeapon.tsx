import type { SimWeapon } from '@/lib/sim/simWeapons'
import { GridSelect, useJson } from '@/ui'

const NONE = ''

type Props = { weaponType: number; value: number | null; onChange: (id: number | null) => void }

/**
 * The character's signature weapon (v1's): one of its type, which it holds in the sim unless another is picked. With
 * none set it holds its type's Training weapon.
 */
export function SignatureWeapon({ weaponType, value, onChange }: Props) {
  const loaded = useJson<SimWeapon[]>('/api/engine/weapons')
  const weapons = loaded.state === 'ready' ? loaded.data.filter((one) => one.weaponType === weaponType) : []
  const options = [
    { value: NONE, label: 'None: its Training weapon' },
    ...weapons.map((one) => ({ value: String(one.id), label: `${one.name} · ${one.rarity}★` })),
  ]
  return (
    <div className="edit-field">
      <span className="ce-label">Signature weapon</span>
      <GridSelect
        label="Signature weapon"
        value={value === null ? NONE : String(value)}
        options={options}
        onChange={(next) => onChange(next === NONE ? null : Number(next))}
      />
    </div>
  )
}
