import type { V1Detail } from '@/lib/unmigrated'
import { Button, PortButton, UnmigratedBadge } from '@/ui'

/** What only a v1 rotation has, over the page: that it is v1's, its state here, and the ways out. */
export function V1Strip({ rotation }: { rotation: V1Detail }) {
  const { id, ported, v1Url, breakdown } = rotation
  return (
    <div className="v1-strip">
      <span className="v1-strip-label">On v1 · #{id}</span>
      {!ported && <UnmigratedBadge />}
      {breakdown == null && <span className="wl-dim">v1 has no saved result for it</span>}
      <span className="v1-strip-out">
        {!ported && <PortButton id={id} />}
        {ported && <Button size="sm" label="Ported rotation" href={`/sim/${id}`} />}
        <Button size="sm" label="Open on v1 ↗" href={v1Url} target="_blank" />
      </span>
    </div>
  )
}
