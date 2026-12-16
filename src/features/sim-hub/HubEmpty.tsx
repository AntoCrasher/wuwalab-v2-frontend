import { Button, EmptyPanel } from '@/ui'
import type { HubTab } from './simHubFormat'

const EMPTY: Record<HubTab, { title: string; detail: string }> = {
  all: { title: 'No rotations yet', detail: 'Create one above to get started.' },
  draft: { title: 'No unpublished rotations', detail: 'A new rotation stays here until it is published.' },
  edited: { title: 'No edited rotations', detail: 'A published rotation shows up here when you change it.' },
  published: { title: 'Nothing published yet', detail: 'Publish a rotation and it shows up here.' },
  verified: {
    title: 'No verified rotations yet',
    detail: 'Request verification in the editor’s Details tab.',
  },
  unmigrated: { title: 'Nothing here', detail: 'No rotation from v1 is waiting in this list.' },
}

type Props = {
  tab: HubTab
  /** the search that found nothing, or null without one */
  search: string | null
  onClear: () => void
}

/** v1's HubEmpty: no match for the search, or nothing in this tab. */
export function HubEmpty({ tab, search, onClear }: Props) {
  if (search === null) {
    return <EmptyPanel {...EMPTY[tab]} />
  }
  return (
    <EmptyPanel
      title="No rotations found"
      detail={`Nothing in this tab matches "${search}".`}
      action={<Button size="sm" label="Clear search" onClick={onClear} />}
    />
  )
}
