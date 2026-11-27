import { BuffIdRow } from '@/ui'

/** A rank's buffs (weaponreson Effect), each by id with its catalog name and effect. */
export function RankBuffs({ ids }: { ids: number[] }) {
  return (
    <div className="wa-buffs">
      <span className="ce-label">Buffs</span>
      {ids.length === 0 && <span className="wl-mono-dim">none</span>}
      {ids.map((id) => (
        <BuffIdRow key={id} id={id} />
      ))}
    </div>
  )
}
