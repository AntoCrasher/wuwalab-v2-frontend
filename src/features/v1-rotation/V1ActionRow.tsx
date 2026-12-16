import type { SiteCharacter } from '@/lib/siteCharacter'
import type { V1Action } from '@/lib/unmigrated'
import { Badge, CancelTag } from '@/ui'
import { notesOf, tagOf } from './v1Actions'

type Props = { action: V1Action; byId: Map<number, SiteCharacter> }

/** One row of v1's action list: who, what, its cancel and the frames set by hand. */
export function V1ActionRow({ action, byId }: Props) {
  if (action.marker !== null) {
    return <div className="v1-marker">{action.marker === 'loopStart' ? 'Loop start' : 'Loop end'}</div>
  }
  const who = action.characterId === null ? undefined : byId.get(action.characterId)
  return (
    <div className="v1-action">
      <span className="v1-action-n">{action.n}</span>
      <span className="v1-action-who" style={{ color: who?.color }}>
        {who?.railName ?? '—'}
      </span>
      <span className="v1-action-name">
        {action.name}
        {action.kind === 'echo' && <Badge variant="neutral" label="echo" />}
        {action.missing && <Badge variant="error" label="missing" />}
      </span>
      <span>{action.cancel !== null && <CancelTag {...tagOf(action.cancel)} />}</span>
      <span className="v1-action-notes">{notesOf(action).join(' · ')}</span>
    </div>
  )
}
