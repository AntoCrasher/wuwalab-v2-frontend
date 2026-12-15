import type { ReactNode } from 'react'
import { Heading, Text, VStack } from '@/ui'

type Props = { title: string; note: string; children: ReactNode }

/** One styleguide section: a heading, what the controls are for, and the specimens. */
export function Section({ title, note, children }: Props) {
  return (
    <VStack gap={3}>
      <Heading level={2}>{title}</Heading>
      <Text color="secondary">{note}</Text>
      <VStack gap={3}>{children}</VStack>
    </VStack>
  )
}
