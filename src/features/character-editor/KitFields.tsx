import { DAMAGE_TYPES, type DamageType } from '@/lib/sim/simDamageTypes'
import { Chip } from '@/ui'
import { FormBuffs } from './FormBuffs'
import { SignatureWeapon } from './SignatureWeapon'

const SEQUENCES = [0, 1, 2, 3, 4, 5, 6]

/** The attack types whose DMG bonus the sim's Stats tab shows (Rover: Resonance Skill, Liberation). */
export function DamageTypes({
  types,
  onChange,
}: {
  types: DamageType[]
  onChange: (types: DamageType[]) => void
}) {
  const toggle = (type: DamageType) =>
    onChange(
      DAMAGE_TYPES.filter(([one]) => (one === type ? !types.includes(one) : types.includes(one))).map(
        ([one]) => one,
      ),
    )
  return (
    <div className="edit-field">
      <span className="ce-label">Damage types</span>
      <span className="ce-color-row">
        {DAMAGE_TYPES.map(([type, , label]) => (
          <Chip
            key={type}
            label={label}
            tooltip={`Show the ${label} DMG bonus in the sim's Stats tab`}
            isOn={types.includes(type)}
            onToggle={() => toggle(type)}
          />
        ))}
      </span>
    </div>
  )
}

/** The sequence the character joins a team at, for one every player has (Rover: S6); the sim can still change it. */
export function AutoSequence({
  sequence,
  onChange,
}: {
  sequence: number
  onChange: (sequence: number) => void
}) {
  return (
    <div className="edit-field">
      <span className="ce-label">Auto sequence</span>
      <span className="ce-color-row">
        {SEQUENCES.map((one) => (
          <Chip
            key={one}
            label={`S${one}`}
            tooltip={`Joins a team at S${one}`}
            isOn={sequence === one}
            onToggle={() => onChange(one)}
          />
        ))}
      </span>
    </div>
  )
}

/** What the character form sets of the kit: the damage types its stats show, its auto sequence, its signature weapon. */
export type Kit = {
  damageTypes: DamageType[]
  autoSequence: number
  signatureWeapon: number | null
  /** the buffs of its second form: rows cast under one are darkened in the sim */
  formBuffs: number[]
}

/** The kit settings, each saved with the form. */
export function KitSettings({
  kit,
  weaponType,
  onChange,
}: {
  kit: Kit
  weaponType: number
  onChange: (kit: Kit) => void
}) {
  return (
    <>
      <DamageTypes types={kit.damageTypes} onChange={(damageTypes) => onChange({ ...kit, damageTypes })} />
      <AutoSequence
        sequence={kit.autoSequence}
        onChange={(autoSequence) => onChange({ ...kit, autoSequence })}
      />
      <SignatureWeapon
        weaponType={weaponType}
        value={kit.signatureWeapon}
        onChange={(signatureWeapon) => onChange({ ...kit, signatureWeapon })}
      />
      <FormBuffs buffs={kit.formBuffs} onChange={(formBuffs) => onChange({ ...kit, formBuffs })} />
    </>
  )
}
