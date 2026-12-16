import type { ReactNode } from 'react'
import { authorsText } from '@/lib/authors'
import { failureLines } from '@/lib/calculations'
import { Badge, Button, Dialog, Heading, VerificationBadge, VStack } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { ownerText, teamOf, type Cast } from './cast'
import { DialogLine, Problems } from './DialogParts'

const WIDTH = 560

type Props = {
  row: LookupRow
  cast: Cast
  onClose: () => void
  /** the footer's left side: the tab's one saving or destructive action */
  footer?: ReactNode
  width?: number
  children: ReactNode
}

/** v1's dialog of a rotation, opened from its row: the team, its state, its errors and who calced it, then the tab's own part. */
export function RotationDialog({ row, cast, onClose, footer, width = WIDTH, children }: Props) {
  const name = [`#${row.id}`, row.type, row.extraInfo].filter((part) => part !== null && part !== '')
  return (
    <Dialog isOpen onOpenChange={(open) => !open && onClose()} width={width} padding={4}>
      <VStack gap={3}>
        <Heading level={3}>
          {teamOf(row, cast)
            .map((one) => one.railName)
            .join(' · ')}
        </Heading>
        <span className="lookup-tags">
          <Badge variant={row.state === 'edited' ? 'blue' : 'neutral'} label={row.state} />
          {row.verification.state === 'verified' && <VerificationBadge state="verified" />}
        </span>
        {row.failures.length > 0 && <Problems lines={failureLines(row.failures)} />}
        <DialogLine label="Rotation">{name.join(' · ')}</DialogLine>
        <DialogLine label="Author">{authorsText(row.authors) || '—'}</DialogLine>
        <DialogLine label="Calced by">{ownerText(row)}</DialogLine>
        {children}
        <div className="lookup-dialog-footer">
          {footer}
          <Button variant="ghost" size="sm" label="Close" onClick={onClose} />
        </div>
      </VStack>
    </Dialog>
  )
}
