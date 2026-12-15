import { Chip } from '@/ui'
import { ROLL_CAP, type View } from './rotationFigures'

const VIEWS: [View, string, string][] = [
  ['figures', 'Figures', 'Rows, damage, frames and dates'],
  [
    'energy',
    'Energy',
    `What each member's Liberations need; the count: asking for more than ${ROLL_CAP} ER rolls`,
  ],
]

type Props = { view: View; over: number; onView: (view: View) => void }

/** The tab's two views; `over`: the rotations asking for more ER rolls than the mark. */
export function ViewChips({ view, over, onView }: Props) {
  return VIEWS.map(([key, label, tooltip]) => (
    <Chip
      key={key}
      label={label}
      tooltip={tooltip}
      isOn={view === key}
      onToggle={() => onView(key)}
      {...(key === 'energy' && over > 0 ? { count: over } : {})}
    />
  ))
}
