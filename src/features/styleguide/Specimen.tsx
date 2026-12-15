import type { ReactNode } from 'react'
import { HStack } from '@/ui'

/** A labeled line of specimens. */
export function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <HStack gap={4} vAlign="center">
      <span className="wl-sg-label">{label}</span>
      <HStack gap={2} vAlign="center" wrap="wrap">
        {children}
      </HStack>
    </HStack>
  )
}
