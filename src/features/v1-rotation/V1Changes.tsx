import { useState } from 'react'
import { holds } from '@/lib/account'
import { sendJson } from '@/lib/api'
import type { SiteCharacter } from '@/lib/siteCharacter'
import { v1RotationPath, type V1Change, type V1Detail } from '@/lib/unmigrated'
import { Button, toastError, toastSuccess, useSession } from '@/ui'
import { V1ActionRow } from './V1ActionRow'

type Props = {
  id: number
  change: V1Change
  byId: Map<number, SiteCharacter>
  onChecked: (rotation: V1Detail) => void
}

/** The team before and after, and the settings that differ, in words. */
function linesOf({ team, timing, details, anotherRotation }: V1Change, byId: Map<number, SiteCharacter>) {
  const names = (ids: (number | null)[]) =>
    ids.map((id) => (id === null ? '—' : (byId.get(id)?.railName ?? `#${id}`))).join(' · ')
  return [
    anotherRotation ? 'This id now holds another rotation on v1.' : null,
    team === null ? null : `Team: ${names(team.from)} → ${names(team.to)}`,
    timing ? 'The timing settings changed.' : null,
    details.length === 0 ? null : `Also changed: ${details.join(', ')}`,
  ].filter((line) => line !== null)
}

/** What v1 published since this rotation was ported; a moderator takes the mark off once the port is checked. */
export function V1Changes({ id, change, byId, onChecked }: Props) {
  const moderator = holds(useSession().user, 'moderator')
  const [busy, setBusy] = useState(false)
  const check = async () => {
    setBusy(true)
    try {
      const body = { publishedAt: change.publishedAt }
      onChecked(await sendJson<V1Detail>('POST', `${v1RotationPath(id)}/checked`, body))
      toastSuccess('Marked as checked')
    } catch (failed) {
      toastError('Not marked', failed)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="v1-changes">
      <div className="v1-changes-head">
        <h2 className="wl-section-title">
          Changed on v1 since it was ported · {new Date(change.publishedAt).toLocaleDateString()}
        </h2>
        {moderator && (
          <Button
            size="sm"
            variant="primary"
            label="Mark checked"
            tooltip="The ported rotation was compared with this version"
            isDisabled={busy}
            onClick={() => void check()}
          />
        )}
      </div>
      {linesOf(change, byId).map((line) => (
        <p key={line}>{line}</p>
      ))}
      {change.actions.map(({ change: kind, action }, at) => (
        <div key={at} className={`v1-diff is-${kind}`}>
          <V1ActionRow action={action} byId={byId} />
        </div>
      ))}
    </section>
  )
}
