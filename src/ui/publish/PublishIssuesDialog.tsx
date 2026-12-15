import { Button } from '@astryxdesign/core/Button'
import { Dialog } from '@astryxdesign/core/Dialog'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import type { PublishIssue } from '@/lib/publishing'
import './publishIssues.css'

const WIDTH = 520

function Issue({ issue, refused }: { issue: PublishIssue; refused: boolean }) {
  const rows =
    issue.rows.length === 0 ? '' : ` · Row${issue.rows.length === 1 ? '' : 's'} ${issue.rows.join(', ')}`
  return (
    <li className={refused ? 'publish-issue publish-issue--refused' : 'publish-issue'}>
      <span className="publish-issue-title">
        {issue.title}
        {rows}
      </span>
      <span className="publish-issue-text">{issue.message}</span>
    </li>
  )
}

type Props = {
  refusals: PublishIssue[]
  warnings: PublishIssue[]
  onClose: () => void
  onAccept: () => void
}

/** Everything the backend's publish check found, in one list: refusals stop it, warnings alone can be accepted. */
export function PublishIssuesDialog({ refusals, warnings, onClose, onAccept }: Props) {
  const refused = refusals.length > 0
  return (
    <Dialog isOpen onOpenChange={(open) => !open && onClose()} width={WIDTH} padding={5}>
      <VStack gap={3}>
        <Heading level={3}>
          {refused ? 'This rotation cannot be published' : 'Publish this rotation?'}
        </Heading>
        <Text type="supporting">
          {refused ? 'Fix what is marked red first:' : 'Check these before it goes up:'}
        </Text>
        <ul className="publish-issues">
          {refusals.map((issue, at) => (
            <Issue key={`refusal-${at}`} issue={issue} refused />
          ))}
          {warnings.map((issue, at) => (
            <Issue key={`warning-${at}`} issue={issue} refused={false} />
          ))}
        </ul>
        <HStack gap={2} justify="end">
          <Button variant="ghost" size="sm" label={refused ? 'Close' : 'Cancel'} onClick={onClose} />
          {!refused && <Button variant="primary" size="sm" label="Publish anyway" onClick={onAccept} />}
        </HStack>
      </VStack>
    </Dialog>
  )
}
