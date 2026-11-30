import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Dialog } from '@astryxdesign/core/Dialog'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'

const NAME = 120

type Props = {
  /** the loaded set's name and notes (saving writes into it), or empty for a new set */
  name: string
  notes: string
  /** false: it failed (and said why), the dialog stays */
  onSave: (name: string, notes: string | null) => Promise<boolean>
  onClose: () => void
}

/**
 * v1's Save Echo Set (components/sim/echoSets/SaveEchoSetDialog): a name and notes. v1's list of characters to enable
 * it for is dropped in v2: a set belongs to the character it is saved from.
 */
export function SaveEchoSetDialog({ name: initialName, notes: initialNotes, onSave, onClose }: Props) {
  const [name, setName] = useState(initialName)
  const [notes, setNotes] = useState(initialNotes)
  const [busy, setBusy] = useState(false)
  const save = async () => {
    if (name.trim() === '' || busy) {
      return
    }
    setBusy(true)
    if (await onSave(name.trim(), notes.trim() === '' ? null : notes.trim())) {
      onClose()
    } else {
      setBusy(false)
    }
  }
  return (
    <Dialog isOpen onOpenChange={(open) => (open ? undefined : onClose())} width={460} padding={5}>
      <VStack gap={3}>
        <Heading level={3}>Save Echo Set</Heading>
        <TextInput
          label="Name"
          value={name}
          placeholder="e.g. Carte HP Build"
          hasAutoFocus
          onChange={(value: string) => setName(value.slice(0, NAME))}
          onEnter={() => void save()}
        />
        <TextArea label="Notes" value={notes} placeholder="Optional notes…" rows={2} onChange={setNotes} />
        <HStack gap={2} justify="end">
          <Button variant="ghost" size="sm" label="Cancel" onClick={onClose} />
          <Button
            variant="primary"
            size="sm"
            label={busy ? 'Saving…' : 'Save'}
            isDisabled={name.trim() === '' || busy}
            onClick={() => void save()}
          />
        </HStack>
      </VStack>
    </Dialog>
  )
}
