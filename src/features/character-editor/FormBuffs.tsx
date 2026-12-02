import { useState } from 'react'
import { TextInput } from '@/ui'

const idsOf = (text: string): number[] =>
  text
    .split(/[\s,]+/)
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0)

/**
 * The buffs that mean the character's second form (Zani's Inferno Mode: 1507501005): the sim darkens a row cast
 * while the character holds one, as v1 did. Buff ids, separated by commas.
 */
export function FormBuffs({ buffs, onChange }: { buffs: number[]; onChange: (buffs: number[]) => void }) {
  const [text, setText] = useState(buffs.join(', '))
  return (
    <div className="edit-field">
      <span className="ce-label">Form buffs</span>
      <TextInput
        label="Form buffs"
        isLabelHidden
        size="sm"
        placeholder="Buff ids of the second form, e.g. 1507501005"
        value={text}
        onChange={(next) => {
          setText(next)
          onChange(idsOf(next))
        }}
      />
    </div>
  )
}
