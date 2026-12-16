import { useNavigate } from 'react-router-dom'
import { Chip } from '@/ui'

export type HubView = 'own' | 'deleted' | 'all'

const VIEWS = {
  deleted: {
    label: 'Deleted rotations',
    path: '/sim/deleted',
    tooltip: 'Rotations you deleted, restorable for 30 days',
  },
  all: { label: 'All rotations', path: '/sim/all', tooltip: "Every account's rotations" },
}

/** v1's HubViewLinks: the hub's other lists, the same row in every view; off your own list only the one shown works, taking you back. */
export function HubViewChips({ view, moderator }: { view: HubView; moderator: boolean }) {
  const navigate = useNavigate()
  const chip = (key: keyof typeof VIEWS) => {
    const isOn = view === key
    return (
      <Chip
        label={VIEWS[key].label}
        isOn={isOn}
        isDisabled={view !== 'own' && !isOn}
        tooltip={isOn ? 'Back to your own rotations' : VIEWS[key].tooltip}
        onToggle={() => void navigate(`${isOn ? '/sim' : VIEWS[key].path}${window.location.search}`)}
      />
    )
  }
  return (
    <span className="hub-tab-actions">
      {chip('deleted')}
      {moderator && chip('all')}
    </span>
  )
}
