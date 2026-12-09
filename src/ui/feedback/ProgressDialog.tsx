import { Dialog } from '@astryxdesign/core/Dialog'
import { Heading } from '@astryxdesign/core/Heading'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'

type Props = { title: string; label: string; done: number; total: number }

const WIDTH = 440

/** A running job's box: what it is doing now and how far that step is. It closes when its owner drops it. */
export function ProgressDialog({ title, label, done, total }: Props) {
  return (
    <Dialog isOpen onOpenChange={() => undefined} width={WIDTH} padding={5}>
      <VStack gap={3}>
        <Heading level={3}>{title}</Heading>
        <Text type="supporting">{label}</Text>
        <ProgressBar label={label} isLabelHidden value={Math.min(done, total)} max={Math.max(total, 1)} />
      </VStack>
    </Dialog>
  )
}
