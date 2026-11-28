import { Button } from '@/ui'

export function HubNewRotation() {
  return (
    <div className="hub-new">
      <div className="hub-new-body">
        <div className="hub-new-label">New rotation</div>
        <div className="hub-new-desc">
          Build a team and rotation from scratch in the editor, and save it when it&apos;s ready.
        </div>
      </div>
      <span className="hub-new-cta">
        <Button variant="primary" size="lg" label="Create new →" href="/sim/new" />
      </span>
    </div>
  )
}
