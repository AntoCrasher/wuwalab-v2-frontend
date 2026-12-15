import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Dialog } from '@astryxdesign/core/Dialog'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { VStack } from '@astryxdesign/core/VStack'

const WIDTH = 440
const NOTE_MAX = 1000

type Props = { onClose: () => void; onDecline: (note: string) => void }

/** v1's decline prompt: the reason is optional and shown to whoever edits the rotation. */
export function DeclineDialog({ onClose, onDecline }: Props) {
  const [note, setNote] = useState('')
  return (
    <Dialog isOpen onOpenChange={(open) => !open && onClose()} width={WIDTH} padding={5}>
      <VStack gap={3}>
        <Heading level={3}>Decline this rotation?</Heading>
        <Text type="supporting">
          It leaves the queue and can&apos;t be requested again until a moderator undeclines it.
        </Text>
        <TextArea
          label="Reason"
          isLabelHidden
          width="100%"
          rows={3}
          maxLength={NOTE_MAX}
          htmlMaxLength={NOTE_MAX}
          placeholder="Reason - shown to the owner (optional)"
          value={note}
          onChange={setNote}
        />
        <HStack gap={2} justify="end">
          <Button variant="ghost" size="sm" label="Cancel" onClick={onClose} />
          <Button variant="destructive" size="sm" label="Decline" onClick={() => onDecline(note)} />
        </HStack>
      </VStack>
    </Dialog>
  )
}
