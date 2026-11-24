import { useState } from 'react'
import { LANGUAGE_LABELS, LANGUAGES, type AdminCharacter, type Language } from '@/lib/adminTypes'
import { sendJson } from '@/lib/api'
import { Button, ColorField, GridCheck, GridText, HStack, toastError, toastSuccess } from '@/ui'

type Props = { character: AdminCharacter; fallbackColor: string; onSaved: () => void; onCancel: () => void }

/**
 * v1's Identity section: the names in four languages and the color. Element and weapon come from the game data. With
 * Element color on (every Rover) no color is stored: the character follows its element's color.
 */
export function CharacterForm({ character, fallbackColor, onSaved, onCancel }: Props) {
  const [names, setNames] = useState<Record<Language, string>>(character.names)
  const [color, setColor] = useState(character.color ?? fallbackColor)
  const [followsElement, setFollowsElement] = useState(character.color === null)

  function save() {
    sendJson('PUT', `/api/admin/characters/${character.id}`, { names, color: followsElement ? null : color })
      .then(() => {
        toastSuccess(`Saved ${names.en}`)
        onSaved()
      })
      .catch((failure: unknown) => toastError('Could not save the character', failure))
  }

  return (
    <div className="edit-form">
      <div className="edit-field">
        <span className="ce-label">Names</span>
        <div className="edit-names">
          {LANGUAGES.map((language) => (
            <GridText
              key={language}
              label={`${LANGUAGE_LABELS[language]} name`}
              placeholder={LANGUAGE_LABELS[language]}
              value={names[language]}
              onChange={(name) => setNames((was) => ({ ...was, [language]: name }))}
            />
          ))}
        </div>
      </div>
      <div className="edit-field">
        <span className="ce-label">Color</span>
        <span className="ce-color-row">
          <GridCheck label="Element color" value={followsElement} onChange={setFollowsElement} />
          <span className="wl-mono-dim">Element color</span>
          {!followsElement && <ColorField label="Character color" value={color} onChange={setColor} />}
        </span>
      </div>
      <HStack gap={2}>
        <Button variant="primary" size="sm" label="Save" onClick={save} />
        <Button variant="ghost" size="sm" label="Cancel" onClick={onCancel} />
      </HStack>
    </div>
  )
}
