import { useState } from 'react'
import { LANGUAGE_LABELS, LANGUAGES, type AdminCharacter, type Language } from '@/lib/adminTypes'
import { sendJson } from '@/lib/api'
import { Button, Chip, ColorField, GridCheck, GridText, HStack, toastError, toastSuccess } from '@/ui'
import { KitSettings, type Kit } from './KitFields'

const FORTE_SLOTS = [1, 2, 3, 4, 5]

/** The forte gauges (SpecialEnergy1-5) the kit uses, one toggle each: only those get a column in the frame data. */
function ForteSlots({ slots, onChange }: { slots: number[]; onChange: (slots: number[]) => void }) {
  const toggle = (slot: number) =>
    onChange(slots.includes(slot) ? slots.filter((one) => one !== slot) : [...slots, slot].sort())
  return (
    <div className="edit-field">
      <span className="ce-label">Forte</span>
      <span className="ce-color-row">
        {FORTE_SLOTS.map((slot) => (
          <Chip
            key={slot}
            label={`F${slot}`}
            tooltip={`SpecialEnergy${slot}`}
            isOn={slots.includes(slot)}
            onToggle={() => toggle(slot)}
          />
        ))}
        {slots.length === 0 && <span className="wl-mono-dim">none</span>}
      </span>
    </div>
  )
}

type NamesProps = {
  slots: number[]
  names: Record<string, string>
  onChange: (names: Record<string, string>) => void
}

/** Each used gauge's name, as the sim's forte tooltips show it (Phoebe: Prayer, Divine Voice). */
function ForteNames({ slots, names, onChange }: NamesProps) {
  if (slots.length === 0) {
    return null
  }
  return (
    <div className="edit-field">
      <span className="ce-label">Forte names</span>
      <div className="edit-names">
        {slots.map((slot) => (
          <GridText
            key={slot}
            label={`F${slot} name`}
            placeholder={`SpecialEnergy${slot}`}
            value={names[String(slot)] ?? ''}
            onChange={(name) => onChange({ ...names, [String(slot)]: name })}
          />
        ))}
      </div>
    </div>
  )
}

/** as the backend's limit */
const SHORT_NAME_MAX = 12

type LanguageNames = Record<Language, string>

/** The character's name in each of the four languages (English required). */
function Names({ names, onChange }: { names: LanguageNames; onChange: (names: LanguageNames) => void }) {
  return (
    <div className="edit-field">
      <span className="ce-label">Names</span>
      <div className="edit-names">
        {LANGUAGES.map((language) => (
          <GridText
            key={language}
            label={`${LANGUAGE_LABELS[language]} name`}
            placeholder={LANGUAGE_LABELS[language]}
            value={names[language]}
            onChange={(name) => onChange({ ...names, [language]: name })}
          />
        ))}
      </div>
    </div>
  )
}

/** The name for tight spaces (timeline labels, table headers); empty: the full name. */
function ShortName({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="edit-field">
      <span className="ce-label">Short name</span>
      <GridText
        label="Short name"
        placeholder={`Tight spaces, at most ${SHORT_NAME_MAX} characters. Empty: the full name`}
        value={value}
        onChange={(next) => onChange(next.slice(0, SHORT_NAME_MAX))}
      />
    </div>
  )
}

type Props = { character: AdminCharacter; fallbackColor: string; onSaved: () => void; onCancel: () => void }

/**
 * v1's Identity section: the names in four languages and the color. Element and weapon come from the game data. With
 * Element color on (every Rover) no color is stored: the character follows its element's color. Then the forte gauges
 * the kit uses and their names, the damage types its stats show and the sequence it joins a team at.
 */
export function CharacterForm({ character, fallbackColor, onSaved, onCancel }: Props) {
  const [names, setNames] = useState<LanguageNames>(character.names)
  const [shortName, setShortName] = useState(character.shortName ?? '')
  const [color, setColor] = useState(character.color ?? fallbackColor)
  const [followsElement, setFollowsElement] = useState(character.color === null)
  const [forteSlots, setForteSlots] = useState(character.forteSlots)
  const [forteNames, setForteNames] = useState(character.forteNames)
  const [kit, setKit] = useState<Kit>({
    damageTypes: character.damageTypes,
    autoSequence: character.autoSequence,
    signatureWeapon: character.signatureWeapon,
    formBuffs: character.formBuffs ?? [],
  })

  function save() {
    sendJson('PUT', `/api/admin/characters/${character.id}`, {
      names,
      shortName: shortName.trim() === '' ? null : shortName.trim(),
      color: followsElement ? null : color,
      forteSlots,
      forteNames,
      ...kit,
    })
      .then(() => {
        toastSuccess(`Saved ${names.en}`)
        onSaved()
      })
      .catch((failure: unknown) => toastError('Could not save the character', failure))
  }

  return (
    <div className="edit-form">
      <Names names={names} onChange={setNames} />
      <ShortName value={shortName} onChange={setShortName} />
      <div className="edit-field">
        <span className="ce-label">Color</span>
        <span className="ce-color-row">
          <GridCheck label="Element color" value={followsElement} onChange={setFollowsElement} />
          <span className="wl-mono-dim">Element color</span>
          {!followsElement && <ColorField label="Character color" value={color} onChange={setColor} />}
        </span>
      </div>
      <ForteSlots slots={forteSlots} onChange={setForteSlots} />
      <ForteNames slots={forteSlots} names={forteNames} onChange={setForteNames} />
      <KitSettings kit={kit} weaponType={character.weaponType} onChange={setKit} />
      <HStack gap={2}>
        <Button variant="primary" size="sm" label="Save" onClick={save} />
        <Button variant="ghost" size="sm" label="Cancel" onClick={onCancel} />
      </HStack>
    </div>
  )
}
